import { chromium } from "playwright";

const BASE = process.env.SMOKE_URL || "http://127.0.0.1:8080";
const failures = [];

function fail(name, message) {
  failures.push(`${name}: ${message}`);
}

async function newPage(browser) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const text = message.text();
    if (/cloudflare|favicon|net::ERR|Failed to load resource/.test(text)) return;
    errors.push(`console: ${text}`);
  });
  return { page, errors };
}

async function check(browser, name, path, verify) {
  const { page, errors } = await newPage(browser);
  try {
    const response = await page.goto(`${BASE}${path}`, { waitUntil: "load", timeout: 20000 });
    if (!response) {
      fail(name, "no response");
      return;
    }
    await verify(page, response);
    for (const error of errors) fail(name, error);
  } catch (error) {
    fail(name, error.message);
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch();

await check(browser, "lesson diagram", "/modules/01-why-okf-and-architecture.html", async (page, response) => {
  if (response.status() !== 200) throw new Error(`HTTP ${response.status()}`);
  await page.waitForSelector(".mermaid-figure svg", { timeout: 15000 });
  const errors = await page.locator('.mermaid-figure svg[aria-roledescription="error"]').count();
  if (errors !== 0) throw new Error("Mermaid rendered an error SVG");
});

await check(browser, "knowledge graph", "/viz.html", async (page, response) => {
  if (response.status() !== 200) throw new Error(`HTTP ${response.status()}`);
  await page.waitForSelector("canvas", { timeout: 15000 });
  const canvases = await page.locator("canvas").count();
  if (canvases < 1) throw new Error("no graph canvas rendered");
});

await check(browser, "course studio", "/references/lessons/course-studio.html?lesson=0", async (page, response) => {
  if (response.status() !== 200) throw new Error(`HTTP ${response.status()}`);
  await page.waitForSelector(".slide.active h2", { timeout: 15000 });
  const heading = (await page.locator(".slide.active h2").first().innerText()).trim();
  if (!heading) throw new Error("active slide has no heading");
});

await check(browser, "quiz score", "/en/references/lessons/course-studio.html?lesson=0&slide=7", async (page, response) => {
  if (response.status() !== 200) throw new Error(`HTTP ${response.status()}`);
  await page.waitForSelector(".slide.active .quiz-opt", { timeout: 15000 });
  const score = page.locator("#quiz-score");
  if ((await score.innerText()).trim() !== "Quiz: 0/4") throw new Error("quiz score did not start at 0/4");

  await page.locator('.slide.active .quiz-opt[data-correct="false"]').first().click();
  const wrong = page.locator(".slide.active .quiz-wrong").first();
  if (!(await wrong.isVisible())) throw new Error("wrong-answer feedback is not visible");
  if (!(await wrong.innerText()).includes("correct answer")) throw new Error("wrong-answer feedback has no correct answer");

  const correct = page.locator('.slide.active .quiz-opt[data-correct="true"]');
  const count = await correct.count();
  if (count !== 4) throw new Error(`expected 4 correct options, got ${count}`);
  for (let i = 0; i < count; i += 1) await correct.nth(i).click();
  await page.waitForFunction(() => document.querySelector("#quiz-score")?.textContent?.includes("4/4"));
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector("#quiz-score");
  if ((await page.locator("#quiz-score").innerText()).trim() !== "Quiz: 4/4") {
    throw new Error("quiz score was not restored after reload");
  }
  await page.locator("[data-quiz-reset]").click();
  await page.waitForFunction(() => document.querySelector("#quiz-score")?.textContent?.includes("0/4"));
});

await check(browser, "next unfinished lesson", "/en/references/lessons/course-studio.html?lesson=0&slide=7", async (page, response) => {
  if (response.status() !== 200) throw new Error(`HTTP ${response.status()}`);
  await page.waitForSelector(".slide.active .quiz-opt", { timeout: 15000 });
  await page.locator("#btn-complete").click();
  await page.waitForFunction(() => document.querySelector("#btn-next")?.textContent?.includes("Next unfinished lesson"));
  await Promise.all([
    page.waitForURL(/lesson=1/, { timeout: 15000 }),
    page.click("#btn-next"),
  ]);
});

await check(browser, "changelog", "/changelog.html", async (page, response) => {
  if (response.status() !== 200) throw new Error(`HTTP ${response.status()}`);
  const heading = (await page.locator("h1").first().innerText()).trim();
  if (!heading) throw new Error("changelog has no heading");
});

await check(browser, "search", "/search.html", async (page, response) => {
  if (response.status() !== 200) throw new Error(`HTTP ${response.status()}`);
  await page.fill("#search-input", "frontmatter");
  await page.waitForSelector(".search-result a", { timeout: 15000 });
  const count = await page.locator(".search-result").count();
  if (count < 1) throw new Error("search returned no results");
  const first = (await page.locator(".search-result h2 a").first().innerText()).trim();
  if (!first) throw new Error("search result has no title");
  if (!page.url().includes("q=frontmatter")) throw new Error("search query was not reflected in the URL");
});

await check(browser, "English search", "/en/search.html", async (page, response) => {
  if (response.status() !== 200) throw new Error(`HTTP ${response.status()}`);
  await page.fill("#search-input", "provenance");
  await page.waitForSelector(".search-result a", { timeout: 15000 });
  if ((await page.locator(".search-result").count()) < 1) throw new Error("English search returned no results");
});

await check(browser, "certificate", "/en/certificate.html", async (page, response) => {
  if (response.status() !== 200) throw new Error(`HTTP ${response.status()}`);
  await page.waitForSelector("#not-yet:not([hidden])");
  await page.evaluate(() => {
    const progress = {};
    for (let id = 0; id < 8; id += 1) progress[id] = { completed: true, visited: [1], quiz: {} };
    progress[0].quiz = { "7:0": true, "7:1": true, "7:2": true, "7:3": true };
    progress.courseCompletedAt = "2026-12-09T00:00:00Z";
    localStorage.setItem("okf-course-progress-en-v2", JSON.stringify(progress));
  });
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector("#certificate:not([hidden])");
  const title = (await page.locator("#cert-title").innerText()).trim();
  if (title !== "Course completed") throw new Error(`unexpected certificate title: ${title}`);
  const score = (await page.locator("#cert-score").innerText()).trim();
  if (!score.endsWith("/ 29")) throw new Error(`unexpected quiz score: ${score}`);
});

await check(browser, "404 page", "/does-not-exist", async (page, response) => {
  if (response.status() !== 404) throw new Error(`expected 404, got ${response.status()}`);
  const text = await page.locator("body").innerText();
  if (!text.includes("Deze pagina bestaat niet")) throw new Error("Dutch 404 page not served");
});

{
  const context = await browser.newContext({ locale: "en-US" });
  const page = await context.newPage();
  try {
    await page.goto(`${BASE}/`, { waitUntil: "load", timeout: 20000 });
    await page.waitForURL((url) => url.pathname === "/en/", { timeout: 15000 });
    if (!(await page.locator("html").getAttribute("lang")).startsWith("en")) {
      fail("browser language", "English browser did not land on the English edition");
    }
    await page.locator('a[hreflang="nl"]').first().click();
    await page.waitForURL((url) => url.pathname === "/", { timeout: 15000 });
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(200);
    if (new URL(page.url()).pathname !== "/") {
      fail("language preference", "manual Dutch choice was not remembered");
    }
  } catch (error) {
    fail("browser language", error.message);
  } finally {
    await context.close();
  }
}

{
  const context = await browser.newContext({ locale: "nl-NL" });
  const page = await context.newPage();
  try {
    await page.goto(`${BASE}/`, { waitUntil: "load", timeout: 20000 });
    await page.waitForTimeout(200);
    if (new URL(page.url()).pathname !== "/") {
      fail("Dutch browser", "Dutch browser was redirected away from the Dutch home page");
    }
  } catch (error) {
    fail("Dutch browser", error.message);
  } finally {
    await context.close();
  }
}

await browser.close();

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("smoke tests passed");
