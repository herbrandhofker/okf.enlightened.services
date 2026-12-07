#!/usr/bin/env node
/**
 * Automated Playwright Live-Demo & Multi-Voice Neural Teacher for OKF v0.3
 * Covers ALL 13 Units: Les 0 + 7 Theory Lessons (Les 1–7) + 5 Hands-On Labs (Lab 1–5)!
 *
 * Features:
 * - Two offline neural voices selectable via CLI (--voice pim | nathalie) AND live
 *   inside the browser HUD (switches voice immediately mid-lesson!).
 * - Zero-dependency localhost HTTP server streaming HTML, JSON, viz.html, and WAVs.
 * - Unmuted Chrome audio (ignoreDefaultArgs: ["--mute-audio"]) + synchronized virtual
 *   laser pointer, quiz answers, and Cytoscape Knowledge Graph node clicks.
 *
 * Usage:
 *   node references/scripts/play_lesson.mjs --lesson 0              # Play Lesson 0
 *   node references/scripts/play_lesson.mjs --lab 1                 # Play Hands-On Lab 1
 *   node references/scripts/play_lesson.mjs --labs                  # Auto-play Labs 1..5
 *   node references/scripts/play_lesson.mjs --all                   # Auto-play all 13 units
 *   node references/scripts/play_lesson.mjs --lab 3 --voice nathalie
 *   node references/scripts/play_lesson.mjs --headless-test         # Self-test all 13 units
 */

import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const COURSE_ROOT = path.resolve(__dirname, "../..");

const require = createRequire(path.join(COURSE_ROOT, ".playwright-demo", "package.json"));
const { chromium } = require("playwright-core");

const manifest = JSON.parse(
  fs.readFileSync(path.join(COURSE_ROOT, "references/lessons/lessons-manifest.json"), "utf-8")
);
const MIN_UNIT_ID = Math.min(...manifest.lessons.map((l) => l.id)); // 0 (Les 0)
const MAX_UNIT_ID = Math.max(...manifest.lessons.map((l) => l.id)); // 12 (Lab 5)

const args = process.argv.slice(2);
const isHeadlessTest = args.includes("--headless-test");
const playAll = args.includes("--all") || isHeadlessTest;
const playLabsOnly = args.includes("--labs");
const autoClose = args.includes("--auto-close") || isHeadlessTest;

function hasAnyCustomAudio() {
  const customDir = path.join(COURSE_ROOT, ".playwright-demo", "audio", "custom");
  if (!fs.existsSync(customDir)) return false;
  for (const sub of fs.readdirSync(customDir)) {
    const p = path.join(customDir, sub);
    if (fs.statSync(p).isDirectory() && fs.readdirSync(p).some((f) => f.endsWith(".wav"))) {
      return true;
    }
  }
  return false;
}

const voiceIdx = args.indexOf("--voice");
const initialVoice =
  voiceIdx !== -1 && ["custom", "pim", "nathalie"].includes(args[voiceIdx + 1])
    ? args[voiceIdx + 1]
    : hasAnyCustomAudio()
      ? "custom"
      : "pim";

const labArgIdx = args.indexOf("--lab");
const lessonArgIdx = args.indexOf("--lesson");
let initialLessonId = MIN_UNIT_ID;
if (playLabsOnly) {
  initialLessonId = 8;
}
if (labArgIdx !== -1) {
  const labNum = Math.min(5, Math.max(1, Number(args[labArgIdx + 1]) || 1));
  initialLessonId = 7 + labNum;
} else if (lessonArgIdx !== -1) {
  const parsed = Number(args[lessonArgIdx + 1]);
  initialLessonId = Number.isNaN(parsed)
    ? MIN_UNIT_ID
    : Math.min(MAX_UNIT_ID, Math.max(MIN_UNIT_ID, parsed));
} else {
  const bare = args.find((a) => /^([0-9]|1[0-2])$/.test(a));
  if (bare !== undefined) initialLessonId = Number(bare);
}

const speedIdx = args.indexOf("--speed");
const speedFactor =
  speedIdx !== -1 ? Number(args[speedIdx + 1]) || 1.0 : isHeadlessTest ? 18.0 : 1.0;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".md": "text/markdown; charset=utf-8",
};

function startLocalServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
      const safeRel = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, "");
      let target = path.resolve(rootDir, safeRel || "index.md");
      // Smart fallback: if 'custom' voice is active and this specific step isn't recorded yet, fall back to 'pim'
      if (
        !fs.existsSync(target) &&
        safeRel.startsWith(".playwright-demo/audio/custom/")
      ) {
        const fallbackRel = safeRel.replace(".playwright-demo/audio/custom/", ".playwright-demo/audio/pim/");
        target = path.resolve(rootDir, fallbackRel);
      }
      if (!target.startsWith(rootDir) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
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
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

function makeHudInitScript(defaultVoice) {
  return (initVoice) => {
    if (!window.__pwDemoState) {
      window.__pwDemoState = {
        paused: false,
        muted: false,
        skipStep: false,
        requestedLesson: null,
        currentLesson: 0,
        currentStep: 1,
        voice: initVoice || "pim",
        playbackRate: 1.0,
      };
    }

    function ensureHud() {
      if (document.getElementById("pw-teacher-hud")) return;

      const style = document.createElement("style");
      style.textContent = `
        #pw-teacher-hud {
          position: fixed;
          left: 16px;
          right: 16px;
          bottom: 12px;
          z-index: 2147483646;
          background: rgba(15, 23, 42, 0.96);
          backdrop-filter: blur(14px);
          border: 1px solid #38bdf8;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.72), 0 0 24px rgba(56, 189, 248, 0.24);
          border-radius: 14px;
          padding: 12px 16px 16px 16px;
          color: #f8fafc;
          font-family: system-ui, -apple-system, sans-serif;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        #pw-hud-badge {
          background: linear-gradient(135deg, #0284c7, #38bdf8);
          color: #082f49;
          font-weight: 800;
          font-size: 11.5px;
          padding: 5px 11px;
          border-radius: 999px;
          white-space: nowrap;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        #pw-hud-badge.is-lab {
          background: linear-gradient(135deg, #059669, #34d399);
          color: #022c22;
        }
        .pw-eq {
          display: inline-flex;
          align-items: flex-end;
          gap: 2px;
          height: 11px;
        }
        .pw-eq i {
          display: block;
          width: 2.5px;
          background: currentColor;
          border-radius: 1px;
          animation: pwBar 0.65s ease-in-out infinite alternate;
        }
        .pw-eq i:nth-child(1) { height: 5px; animation-delay: 0s; }
        .pw-eq i:nth-child(2) { height: 11px; animation-delay: 0.18s; }
        .pw-eq i:nth-child(3) { height: 7px; animation-delay: 0.34s; }
        .pw-eq.idle i { animation: none; height: 3px; }
        @keyframes pwBar {
          from { height: 3px; }
          to { height: 11px; }
        }
        #pw-hud-text {
          flex: 1;
          font-size: 14.2px;
          line-height: 1.45;
          color: #f1f5f9;
        }
        #pw-hud-controls {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .pw-hud-btn, .pw-hud-select {
          background: #1e293b;
          color: #e2e8f0;
          border: 1px solid #475569;
          border-radius: 8px;
          padding: 6px 10px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }
        .pw-hud-btn:hover, .pw-hud-select:hover { border-color: #38bdf8; color: #38bdf8; }
        #pw-hud-progress-track {
          position: absolute;
          left: 12px;
          right: 12px;
          bottom: 4px;
          height: 4px;
          background: rgba(51, 65, 85, 0.75);
          border-radius: 999px;
          overflow: hidden;
        }
        #pw-hud-progress-bar {
          height: 100%;
          width: 0%;
          background: linear-gradient(90deg, #38bdf8, #34d399);
          transition: width 0.1s linear;
        }
        #pw-laser {
          position: fixed;
          top: -60px;
          left: -60px;
          width: 24px;
          height: 24px;
          margin-left: -12px;
          margin-top: -12px;
          border-radius: 50%;
          background: radial-gradient(circle, #ffffff 15%, #38bdf8 55%, rgba(56, 189, 248, 0) 75%);
          box-shadow: 0 0 18px 6px rgba(56, 189, 248, 0.78);
          pointer-events: none;
          z-index: 2147483647;
          transition: transform 0.48s cubic-bezier(0.22, 1, 0.36, 1);
        }
        #pw-laser.pulse::after {
          content: "";
          position: absolute;
          inset: -12px;
          border-radius: 50%;
          border: 2.5px solid #34d399;
          animation: pwRipple 0.52s ease-out forwards;
        }
        @keyframes pwRipple {
          from { transform: scale(0.4); opacity: 1; }
          to { transform: scale(1.9); opacity: 0; }
        }
        .pw-spotlight {
          outline: 2.5px solid #34d399 !important;
          outline-offset: 3px !important;
        }
      `;
      document.head.appendChild(style);

      const hud = document.createElement("div");
      hud.id = "pw-teacher-hud";
      hud.innerHTML = `
        <div id="pw-hud-badge">
          <span class="pw-eq idle" id="pw-eq"><i></i><i></i><i></i></span>
          <span id="pw-badge-label">OKF DOCENT</span>
        </div>
        <div id="pw-hud-text">Welkom bij de gesproken OKF v0.3 cursus &amp; hands-on labs!</div>
        <div id="pw-hud-controls">
          <select class="pw-hud-select" id="pw-lesson-select" title="Kies een gesproken Les (0–7) of Hands-On Lab (1–5)">
            <optgroup label="Theorie (Les 0–7)">
              <option value="0">▶ Les 0: De Grote Schoonmaak</option>
              <option value="1">▶ Les 1: Architectuur</option>
              <option value="2">▶ Les 2: YAML & Bundels</option>
              <option value="3">▶ Les 3: Kennisgraaf</option>
              <option value="4">▶ Les 4: Trust & Provenance</option>
              <option value="5">▶ Les 5: Attested Computations</option>
              <option value="6">▶ Les 6: AI-Agents & MCP</option>
              <option value="7">▶ Les 7: Validatie & CI/CD</option>
            </optgroup>
            <optgroup label="Praktijk (Lab 1–5)">
              <option value="8">🧪 Lab 1: Bootstrap Bundel</option>
              <option value="9">🧪 Lab 2: Trust & Deprecatie</option>
              <option value="10">🧪 Lab 3: SQLite Attestatie</option>
              <option value="11">🧪 Lab 4: Conflict-Resolver</option>
              <option value="12">🧪 Lab 5: v0.2 Migratie & CI</option>
            </optgroup>
          </select>
          <select class="pw-hud-select" id="pw-voice-select" title="Wissel direct tussen jouw eigen stem en de AI-stemmen">
            <option value="custom">🎙️ Mijn Stem</option>
            <option value="pim">🎤 Pim (AI NL)</option>
            <option value="nathalie">🎤 Nathalie (AI Vrouw)</option>
          </select>
          <button class="pw-hud-btn" id="pw-btn-mute">🔊</button>
          <button class="pw-hud-btn" id="pw-btn-pause">⏸ Pauze</button>
          <button class="pw-hud-btn" id="pw-btn-next">⏭ Stap</button>
        </div>
        <div id="pw-hud-progress-track"><div id="pw-hud-progress-bar"></div></div>
      `;
      document.body.appendChild(hud);

      const laser = document.createElement("div");
      laser.id = "pw-laser";
      document.body.appendChild(laser);

      const sel = document.getElementById("pw-lesson-select");
      sel.value = String(window.__pwDemoState.currentLesson ?? 0);
      sel.addEventListener("change", (e) => {
        if (window.__pwCurrentAudio) window.__pwCurrentAudio.pause();
        window.__pwDemoState.requestedLesson = Number(e.target.value);
        window.__pwDemoState.paused = false;
      });

      const vSel = document.getElementById("pw-voice-select");
      vSel.value = window.__pwDemoState.voice || "pim";
      vSel.addEventListener("change", (e) => {
        const newVoice = e.target.value;
        window.__pwDemoState.voice = newVoice;
        // Hot-swap audio immediately on the active step!
        if (window.__pwCurrentAudio && !window.__pwAudioDone) {
          window.__pwCurrentAudio.pause();
          const lid = String(window.__pwDemoState.currentLesson).padStart(2, "0");
          const sid = String(window.__pwDemoState.currentStep).padStart(2, "0");
          const a = new Audio(`/.playwright-demo/audio/${newVoice}/lesson-${lid}/step-${sid}.wav`);
          a.playbackRate = window.__pwDemoState.playbackRate || 1.0;
          a.muted = Boolean(window.__pwDemoState.muted);
          window.__pwCurrentAudio = a;
          a.addEventListener("ended", () => { window.__pwAudioDone = true; });
          a.addEventListener("error", () => { window.__pwAudioDone = true; });
          if (!window.__pwDemoState.paused) a.play().catch(() => { window.__pwAudioDone = true; });
        }
      });

      document.addEventListener(
        "click",
        (e) => {
          const link = e.target.closest && e.target.closest(".lesson-switch");
          if (link && link.id && link.id.startsWith("switch-lesson-")) {
            e.preventDefault();
            const lid = Number(link.id.replace("switch-lesson-", ""));
            if (window.__pwCurrentAudio) window.__pwCurrentAudio.pause();
            window.__pwDemoState.requestedLesson = lid;
            window.__pwDemoState.paused = false;
          }
        },
        true
      );

      document.getElementById("pw-btn-mute").addEventListener("click", () => {
        window.__pwDemoState.muted = !window.__pwDemoState.muted;
        if (window.__pwCurrentAudio) {
          window.__pwCurrentAudio.muted = window.__pwDemoState.muted;
        }
        document.getElementById("pw-btn-mute").textContent = window.__pwDemoState.muted ? "🔇" : "🔊";
      });

      document.getElementById("pw-btn-pause").addEventListener("click", () => {
        window.__pwDemoState.paused = !window.__pwDemoState.paused;
        const a = window.__pwCurrentAudio;
        if (a) {
          if (window.__pwDemoState.paused) a.pause();
          else if (!a.ended) a.play().catch(() => {});
        }
        document.getElementById("pw-btn-pause").textContent = window.__pwDemoState.paused ? "▶ Hervat" : "⏸ Pauze";
      });

      document.getElementById("pw-btn-next").addEventListener("click", () => {
        if (window.__pwCurrentAudio) window.__pwCurrentAudio.pause();
        window.__pwDemoState.skipStep = true;
        window.__pwDemoState.paused = false;
        document.getElementById("pw-btn-pause").textContent = "⏸ Pauze";
      });
    }

    window.__pwEnsureHud = ensureHud;
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", ensureHud);
    } else {
      ensureHud();
    }
  };
}

async function laserClick(page, selector) {
  const loc = page.locator(selector).first();
  await loc.waitFor({ state: "visible", timeout: 5000 });
  await loc.scrollIntoViewIfNeeded();
  const box = await loc.boundingBox();
  if (box) {
    const cx = box.x + Math.min(box.width / 2, 170);
    const cy = box.y + box.height / 2;
    await page.evaluate(
      ({ cx, cy, selector }) => {
        window.__pwEnsureHud();
        document.querySelectorAll(".pw-spotlight").forEach((el) => el.classList.remove("pw-spotlight"));
        const target = document.querySelector(selector);
        if (target) target.classList.add("pw-spotlight");
        const laser = document.getElementById("pw-laser");
        if (laser) {
          laser.style.top = "0px";
          laser.style.left = "0px";
          laser.style.transform = `translate(${cx}px, ${cy}px)`;
        }
      },
      { cx, cy, selector }
    );
    await page.waitForTimeout(Math.max(70, Math.round(450 / speedFactor)));
    await page.evaluate(() => {
      const laser = document.getElementById("pw-laser");
      if (laser) {
        laser.classList.remove("pulse");
        void laser.offsetWidth;
        laser.classList.add("pulse");
      }
    });
  }
  await loc.click();
}

async function laserClickCytoscapeNode(page, conceptId) {
  const pos = await page.evaluate((id) => {
    if (!window.cy) return null;
    const node = window.cy.getElementById(id);
    if (!node || !node.length) return null;
    const rp = node.renderedPosition();
    const rect = document.getElementById("cy").getBoundingClientRect();
    return { x: rect.left + rp.x, y: rect.top + rp.y };
  }, conceptId);

  if (pos) {
    await page.evaluate(({ x, y }) => {
      window.__pwEnsureHud();
      const laser = document.getElementById("pw-laser");
      if (laser) {
        laser.style.top = "0px";
        laser.style.left = "0px";
        laser.style.transform = `translate(${x}px, ${y}px)`;
      }
    }, pos);
    await page.waitForTimeout(Math.max(70, Math.round(480 / speedFactor)));
    await page.evaluate(() => {
      const laser = document.getElementById("pw-laser");
      if (laser) {
        laser.classList.remove("pulse");
        void laser.offsetWidth;
        laser.classList.add("pulse");
      }
    });
  }
  await page.evaluate((id) => {
    if (typeof window.selectConcept === "function") window.selectConcept(id);
  }, conceptId);
}

async function speakAndNarrate(page, lessonId, stepIdx, badgeText, hudHtml, playbackRate, silentFastMode) {
  await page.evaluate(
    ({ lessonId, stepIdx, badgeText, hudHtml, playbackRate, silentFastMode }) => {
      window.__pwEnsureHud();
      const st = window.__pwDemoState;
      st.currentLesson = lessonId;
      st.currentStep = stepIdx;
      st.playbackRate = Math.min(4.0, Math.max(0.5, playbackRate));
      st.skipStep = false;

      const sel = document.getElementById("pw-lesson-select");
      if (sel) sel.value = String(lessonId);
      const vSel = document.getElementById("pw-voice-select");
      if (vSel) vSel.value = st.voice || "pim";

      const badgeWrap = document.getElementById("pw-hud-badge");
      if (badgeWrap) badgeWrap.classList.toggle("is-lab", lessonId >= 8);
      document.getElementById("pw-badge-label").textContent = badgeText;
      document.getElementById("pw-hud-text").innerHTML = hudHtml;
      document.getElementById("pw-hud-progress-bar").style.width = "0%";

      if (window.__pwCurrentAudio) {
        window.__pwCurrentAudio.pause();
        window.__pwCurrentAudio = null;
      }

      if (silentFastMode) {
        window.__pwAudioDone = true;
        return;
      }

      const activeVoice = st.voice || "pim";
      const audioUrl = `/.playwright-demo/audio/${activeVoice}/lesson-${String(lessonId).padStart(2, "0")}/step-${String(stepIdx).padStart(2, "0")}.wav`;

      window.__pwAudioDone = false;
      const audio = new Audio(audioUrl);
      audio.playbackRate = st.playbackRate;
      audio.muted = Boolean(st.muted);
      window.__pwCurrentAudio = audio;

      const eq = document.getElementById("pw-eq");
      if (eq) eq.classList.remove("idle");

      audio.addEventListener("ended", () => {
        window.__pwAudioDone = true;
        if (eq) eq.classList.add("idle");
      });
      audio.addEventListener("error", () => {
        window.__pwAudioDone = true;
        if (eq) eq.classList.add("idle");
      });
      audio.play().catch(() => {
        window.__pwAudioDone = true;
        if (eq) eq.classList.add("idle");
      });
    },
    { lessonId, stepIdx, badgeText, hudHtml, playbackRate, silentFastMode }
  );

  if (silentFastMode) {
    await page.waitForTimeout(130);
    return null;
  }

  while (true) {
    const status = await page.evaluate(() => {
      const st = window.__pwDemoState;
      const a = window.__pwCurrentAudio;
      const eq = document.getElementById("pw-eq");
      if (eq) eq.classList.toggle("idle", Boolean(st.paused || st.muted || window.__pwAudioDone));
      if (a && a.duration && isFinite(a.duration)) {
        const pct = Math.min(100, (a.currentTime / a.duration) * 100);
        const bar = document.getElementById("pw-hud-progress-bar");
        if (bar) bar.style.width = `${pct}%`;
      }
      return {
        done: Boolean(window.__pwAudioDone),
        skip: Boolean(st.skipStep),
        requestedLesson: st.requestedLesson,
      };
    });

    if (status.requestedLesson !== null && status.requestedLesson !== undefined) {
      await page.evaluate(() => {
        window.__pwDemoState.requestedLesson = null;
      });
      return status.requestedLesson;
    }
    if (status.skip || status.done) break;
    await page.waitForTimeout(90);
  }

  await page.evaluate(() => {
    const bar = document.getElementById("pw-hud-progress-bar");
    if (bar) bar.style.width = "100%";
  });
  await page.waitForTimeout(Math.max(100, Math.round(520 / speedFactor)));
  return null;
}

function unitLabel(unitId) {
  return unitId >= 8 ? `Lab ${unitId - 7}` : `Les ${unitId}`;
}

async function appendNextUnitButton(page, curUnitId) {
  const nextId = curUnitId < MAX_UNIT_ID ? curUnitId + 1 : MIN_UNIT_ID;
  const label = unitLabel(nextId);
  await page.evaluate(
    ({ nextId, label }) => {
      const textEl = document.getElementById("pw-hud-text");
      if (textEl) {
        textEl.innerHTML += ` &nbsp;·&nbsp; <button class="pw-hud-btn" style="border-color:#34d399;color:#34d399" onclick="window.__pwDemoState.requestedLesson=${nextId}">▶ Start Gesproken ${label} ➔</button>`;
      }
    },
    { nextId, label }
  );
}

async function presentUnit(page, baseUrl, unitId, activeVoiceHolder) {
  const lesson = manifest.lessons.find((l) => l.id === unitId);
  if (!lesson) throw new Error(`Unknown unit ${unitId}`);

  console.log(`[OKF Voice Demo] Starting ${unitLabel(lesson.id)}: ${lesson.title}`);

  // Persist chosen voice across page navigations
  const prevVoice = await page.evaluate(() => window.__pwDemoState?.voice).catch(() => null);
  if (prevVoice) activeVoiceHolder.voice = prevVoice;

  await page.goto(`${baseUrl}/references/lessons/course-studio.html?lesson=${unitId}`);
  await page.waitForFunction(() => window.__studioReady === true);
  await page.evaluate(
    ({ unitId, voice }) => {
      if (window.__pwDemoState) {
        window.__pwDemoState.currentLesson = unitId;
        window.__pwDemoState.voice = voice;
      }
      const vSel = document.getElementById("pw-voice-select");
      if (vSel) vSel.value = voice;
    },
    { unitId, voice: activeVoiceHolder.voice }
  );

  for (let i = 0; i < lesson.steps.length; i++) {
    const step = lesson.steps[i];

    const earlySwitch = await page.evaluate(() => {
      const req = window.__pwDemoState?.requestedLesson;
      if (req !== null && req !== undefined) {
        window.__pwDemoState.requestedLesson = null;
        return req;
      }
      return null;
    });
    if (earlySwitch !== null) return earlySwitch;

    if (step.openViz) {
      const curVoice = await page.evaluate(() => window.__pwDemoState?.voice).catch(() => null);
      if (curVoice) activeVoiceHolder.voice = curVoice;

      const hasBtn = await page.locator("#btn-open-viz").count();
      if (hasBtn > 0) {
        await Promise.all([page.waitForNavigation(), laserClick(page, "#btn-open-viz")]);
      } else {
        await page.goto(`${baseUrl}/viz.html`);
      }
      await page.waitForSelector("#cy");
      await page.evaluate((voice) => {
        if (window.__pwDemoState) window.__pwDemoState.voice = voice;
      }, activeVoiceHolder.voice);
      await page.waitForTimeout(Math.max(100, Math.round(650 / speedFactor)));
      if (step.vizNode) {
        await laserClickCytoscapeNode(page, step.vizNode);
      }
    } else {
      if (step.click) {
        await laserClick(page, step.click);
      }
      if (step.extraClicks) {
        for (const extraSel of step.extraClicks) {
          await page.waitForTimeout(Math.max(70, Math.round(320 / speedFactor)));
          await laserClick(page, extraSel);
        }
      }
    }

    const jumpedToUnit = await speakAndNarrate(
      page,
      unitId,
      i + 1,
      step.badge,
      step.hud,
      speedFactor,
      isHeadlessTest
    );
    if (jumpedToUnit !== null && jumpedToUnit !== undefined) return jumpedToUnit;
  }

  console.log(`[OKF Voice Demo] Completed ${unitLabel(lesson.id)}`);
  return null;
}

async function main() {
  const server = await startLocalServer(COURSE_ROOT);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  console.log(`[OKF Voice Demo] Local course & audio server listening on ${baseUrl}`);
  const browser = await chromium.launch({
    executablePath: "/usr/bin/google-chrome",
    headless: isHeadlessTest,
    ignoreDefaultArgs: isHeadlessTest ? [] : ["--mute-audio"],
    args: ["--window-size=1440,940", "--autoplay-policy=no-user-gesture-required"],
  });

  const context = await browser.newContext({
    viewport: { width: 1400, height: 860 },
  });
  const hudFn = makeHudInitScript(initialVoice);
  await context.addInitScript(hudFn, initialVoice);

  const page = await context.newPage();
  const activeVoiceHolder = { voice: initialVoice };

  let currentUnit = initialLessonId;
  while (currentUnit !== null) {
    const nextRequested = await presentUnit(page, baseUrl, currentUnit, activeVoiceHolder);
    if (nextRequested !== null && nextRequested !== undefined) {
      currentUnit = nextRequested;
      continue;
    }
    if ((playAll || playLabsOnly) && currentUnit < MAX_UNIT_ID) {
      currentUnit += 1;
      continue;
    }
    break;
  }

  console.log("[OKF Voice Demo] ALL_REQUESTED_UNITS_COMPLETED");

  if (autoClose) {
    await browser.close();
    server.close();
    return;
  }

  await appendNextUnitButton(page, currentUnit);

  while (!page.isClosed()) {
    const req = await page
      .evaluate(() => {
        const r = window.__pwDemoState?.requestedLesson;
        if (r !== null && r !== undefined) {
          window.__pwDemoState.requestedLesson = null;
          return r;
        }
        return null;
      })
      .catch(() => null);

    if (req !== null && req !== undefined) {
      let active = req;
      while (active !== null) {
        const jump = await presentUnit(page, baseUrl, active, activeVoiceHolder);
        if (jump !== null && jump !== undefined) {
          active = jump;
        } else {
          await appendNextUnitButton(page, active);
          active = null;
        }
      }
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  await browser.close().catch(() => {});
  server.close();
}

main().catch((err) => {
  if (String(err).includes("has been closed") || String(err).includes("Target closed")) {
    console.log("[OKF Voice Demo] Browser window closed by user.");
    process.exit(0);
  }
  console.error("[OKF Voice Demo] Error:", err);
  process.exit(1);
});
