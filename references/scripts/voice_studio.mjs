#!/usr/bin/env node
/**
 * Local Voice Recording Studio Server & Launcher for OKF v0.3.
 *
 * Opens references/lessons/voice-recorder.html in Chrome with automatic
 * microphone permission granted on localhost, and exposes REST endpoints to:
 * - Record via browser MediaRecorder (or Linux PipeWire pw-record fallback)
 * - Convert & loudness-normalize recordings via ffmpeg (-16 LUFS + 80Hz highpass)
 *   into .playwright-demo/audio/custom/lesson-XX/step-YY.wav
 * - Edit and persist teleprompter scripts in lessons-manifest.json
 * - Launch the automated Playwright live-demo playing the user's recorded voice!
 *
 * Usage:
 *   node references/scripts/voice_studio.mjs
 *   node references/scripts/voice_studio.mjs --studio   # open Course Studio with editable transcripts
 *   node references/scripts/voice_studio.mjs --studio --no-open --port 8090   # background server only
 *   node references/scripts/voice_studio.mjs --self-test
 */

import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const COURSE_ROOT = path.resolve(__dirname, "../..");
const CUSTOM_AUDIO_ROOT = path.join(COURSE_ROOT, ".playwright-demo", "audio", "custom");
const MANIFEST_PATH = path.join(COURSE_ROOT, "references", "lessons", "lessons-manifest.json");

const require = createRequire(path.join(COURSE_ROOT, ".playwright-demo", "package.json"));
const { chromium } = require("playwright-core");

const isSelfTest = process.argv.includes("--self-test");
const openCourseStudio = process.argv.includes("--studio");
const noOpen = process.argv.includes("--no-open");
const portArgIdx = process.argv.indexOf("--port");
const requestedPort = portArgIdx >= 0 ? Number(process.argv[portArgIdx + 1]) : 0;

function findFfmpeg() {
  const candidates = [
    "/home/herbrand/.local/bin/ffmpeg",
    "/usr/bin/ffmpeg",
    path.join(os.homedir(), ".cache/ms-playwright/ffmpeg-1013/ffmpeg-linux"),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return "ffmpeg";
}

const FFMPEG_BIN = findFfmpeg();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".webm": "audio/webm",
  ".md": "text/markdown; charset=utf-8",
};

function scanCustomStatus() {
  const result = {};
  if (!fs.existsSync(CUSTOM_AUDIO_ROOT)) return result;
  for (const entry of fs.readdirSync(CUSTOM_AUDIO_ROOT)) {
    const m = entry.match(/^lesson-(\d+)$/);
    if (!m) continue;
    const lid = String(Number(m[1]));
    const dir = path.join(CUSTOM_AUDIO_ROOT, entry);
    if (!fs.statSync(dir).isDirectory()) continue;
    const steps = [];
    for (const f of fs.readdirSync(dir)) {
      const sm = f.match(/^step-(\d+)\.wav$/);
      if (sm) steps.push(Number(sm[1]));
    }
    steps.sort((a, b) => a - b);
    result[lid] = steps;
  }
  return result;
}

function convertToWav(inputPath, outputWavPath, normalize) {
  fs.mkdirSync(path.dirname(outputWavPath), { recursive: true });
  const ffArgs = ["-y", "-i", inputPath];
  if (normalize) {
    ffArgs.push("-af", "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11");
  }
  ffArgs.push("-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", outputWavPath);
  const proc = spawnSync(FFMPEG_BIN, ffArgs, { encoding: "utf-8" });
  if (proc.status !== 0) {
    // Fallback without audio filter if clip is ultra-short (<0.3s)
    const fallback = spawnSync(
      FFMPEG_BIN,
      ["-y", "-i", inputPath, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", outputWavPath],
      { encoding: "utf-8" }
    );
    if (fallback.status !== 0) {
      throw new Error(`ffmpeg failed: ${fallback.stderr || proc.stderr}`);
    }
  }
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

let activePwRecordProc = null;
let activePwTempFile = null;

function startStudioServer(port = 0) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const url = new URL(req.url || "/", "http://127.0.0.1");

        if (req.method === "GET" && url.pathname === "/api/custom-status") {
          const payload = JSON.stringify(scanCustomStatus());
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(payload);
          return;
        }

        if (req.method === "POST" && url.pathname === "/api/save-audio") {
          const lesson = Number(url.searchParams.get("lesson") || "1");
          const step = Number(url.searchParams.get("step") || "1");
          const normalize = url.searchParams.get("normalize") !== "0";
          const buf = await collectBody(req);

          const tmpIn = path.join(os.tmpdir(), `okf-rec-${Date.now()}-${Math.random().toString(16).slice(2)}.bin`);
          fs.writeFileSync(tmpIn, buf);

          const outWav = path.join(
            CUSTOM_AUDIO_ROOT,
            `lesson-${String(lesson).padStart(2, "0")}`,
            `step-${String(step).padStart(2, "0")}.wav`
          );
          try {
            convertToWav(tmpIn, outWav, normalize);
          } finally {
            fs.rmSync(tmpIn, { force: true });
          }

          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: true, path: outWav }));
          return;
        }

        if (req.method === "POST" && url.pathname === "/api/pw-record-start") {
          if (activePwRecordProc) {
            activePwRecordProc.kill("SIGINT");
            activePwRecordProc = null;
          }
          activePwTempFile = path.join(os.tmpdir(), `okf-pwrec-${Date.now()}.wav`);
          activePwRecordProc = spawn("/usr/bin/pw-record", [activePwTempFile]);
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        if (req.method === "POST" && url.pathname === "/api/pw-record-stop") {
          const lesson = Number(url.searchParams.get("lesson") || "1");
          const step = Number(url.searchParams.get("step") || "1");
          const normalize = url.searchParams.get("normalize") !== "0";

          if (activePwRecordProc) {
            await new Promise((r) => {
              activePwRecordProc.once("exit", r);
              activePwRecordProc.kill("SIGINT");
              setTimeout(r, 800);
            });
            activePwRecordProc = null;
          }

          const outWav = path.join(
            CUSTOM_AUDIO_ROOT,
            `lesson-${String(lesson).padStart(2, "0")}`,
            `step-${String(step).padStart(2, "0")}.wav`
          );
          if (activePwTempFile && fs.existsSync(activePwTempFile)) {
            try {
              convertToWav(activePwTempFile, outWav, normalize);
            } finally {
              fs.rmSync(activePwTempFile, { force: true });
            }
          }
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        if (req.method === "POST" && url.pathname === "/api/delete-audio") {
          const lesson = Number(url.searchParams.get("lesson") || "1");
          const step = Number(url.searchParams.get("step") || "1");
          const outWav = path.join(
            CUSTOM_AUDIO_ROOT,
            `lesson-${String(lesson).padStart(2, "0")}`,
            `step-${String(step).padStart(2, "0")}.wav`
          );
          fs.rmSync(outWav, { force: true });
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        if (req.method === "POST" && url.pathname === "/api/save-script") {
          const body = JSON.parse((await collectBody(req)).toString("utf-8"));
          const data = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf-8"));
          const unit = data.lessons.find((l) => l.id === Number(body.lesson));
          if (unit && unit.steps[Number(body.step) - 1]) {
            unit.steps[Number(body.step) - 1].voice = String(body.voice);
            fs.writeFileSync(MANIFEST_PATH, JSON.stringify(data, null, 2) + "\n", "utf-8");
          }
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        if (req.method === "POST" && url.pathname === "/api/launch-demo") {
          const rawLesson = url.searchParams.get("lesson");
          const lesson = rawLesson !== null && rawLesson !== "" ? Number(rawLesson) : 0;
          const child = spawn(
            process.execPath,
            [path.join(COURSE_ROOT, "references/scripts/play_lesson.mjs"), "--lesson", String(lesson), "--voice", "custom"],
            { cwd: COURSE_ROOT, detached: true, stdio: "ignore" }
          );
          child.unref();
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        // Static file serving
        const safeRel = decodeURIComponent(url.pathname).replace(/^\/+/, "");
        const target = path.resolve(COURSE_ROOT, safeRel || "references/lessons/voice-recorder.html");
        if (!target.startsWith(COURSE_ROOT) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
          res.writeHead(404, { "Content-Type": "text/plain" });
          res.end("Not found");
          return;
        }
        const ext = path.extname(target).toLowerCase();
        const stat = fs.statSync(target);
        res.writeHead(200, {
          "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
          "Content-Length": stat.size,
          "Cache-Control": "no-cache",
        });
        fs.createReadStream(target).pipe(res);
      } catch (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: String(err) }));
      }
    });
    server.on("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

async function runSelfTest(baseUrl) {
  console.log("[Voice Studio Self-Test] Testing API & ffmpeg normalization pipeline...");
  // Use an existing WAV from pim as sample input blob, save as custom lesson 1 step 99, verify status, then delete!
  const sampleWav = path.join(COURSE_ROOT, ".playwright-demo/audio/pim/lesson-01/step-01.wav");
  const raw = fs.readFileSync(sampleWav);

  const saveRes = await fetch(`${baseUrl}/api/save-audio?lesson=1&step=99&normalize=1`, {
    method: "POST",
    body: raw,
  }).then((r) => r.json());
  if (!saveRes.ok) throw new Error("save-audio failed: " + JSON.stringify(saveRes));

  const status1 = await fetch(`${baseUrl}/api/custom-status`).then((r) => r.json());
  if (!status1["1"] || !status1["1"].includes(99)) {
    throw new Error("custom-status missing step 99: " + JSON.stringify(status1));
  }

  await fetch(`${baseUrl}/api/delete-audio?lesson=1&step=99`, { method: "POST" });
  const status2 = await fetch(`${baseUrl}/api/custom-status`).then((r) => r.json());
  if (status2["1"] && status2["1"].includes(99)) {
    throw new Error("delete-audio did not clean step 99");
  }
  console.log("[Voice Studio Self-Test] PASSED!");
}

async function main() {
  const server = await startStudioServer(requestedPort);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const startPage = openCourseStudio
    ? "course-studio.html?lesson=0"
    : "voice-recorder.html";
  console.log(`[OKF Voice Studio] Listening on ${baseUrl}/references/lessons/${startPage}`);

  if (isSelfTest) {
    await runSelfTest(baseUrl);
    server.close();
    return;
  }

  if (noOpen) {
    console.log("[OKF Voice Studio] Server-only mode. Open the URL above; press Ctrl+C to stop.");
    await new Promise((resolve) => {
      process.once("SIGINT", resolve);
      process.once("SIGTERM", resolve);
    });
    server.close();
    return;
  }

  const browser = await chromium.launch({
    executablePath: "/usr/bin/google-chrome",
    headless: false,
    ignoreDefaultArgs: ["--mute-audio"],
    args: ["--window-size=1480,940", "--autoplay-policy=no-user-gesture-required"],
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 870 },
    permissions: ["microphone"],
  });
  await context.grantPermissions(["microphone"], { origin: baseUrl });

  const page = await context.newPage();
  await page.goto(`${baseUrl}/references/lessons/${startPage}`);

  await new Promise((resolve) => {
    page.on("close", resolve);
    context.on("close", resolve);
    browser.on("disconnected", resolve);
  });

  if (activePwRecordProc) activePwRecordProc.kill("SIGINT");
  await browser.close().catch(() => {});
  server.close();
}

main().catch((err) => {
  console.error("[OKF Voice Studio] Error:", err);
  process.exit(1);
});
