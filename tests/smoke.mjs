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
  await page.waitForSelector("pre.mermaid svg", { timeout: 15000 });
  const errors = await page.locator('pre.mermaid svg[aria-roledescription="error"]').count();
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

await check(browser, "changelog", "/changelog.html", async (page, response) => {
  if (response.status() !== 200) throw new Error(`HTTP ${response.status()}`);
  const heading = (await page.locator("h1").first().innerText()).trim();
  if (!heading) throw new Error("changelog has no heading");
});

await check(browser, "404 page", "/does-not-exist", async (page, response) => {
  if (response.status() !== 404) throw new Error(`expected 404, got ${response.status()}`);
  const text = await page.locator("body").innerText();
  if (!text.includes("Deze pagina bestaat niet")) throw new Error("Dutch 404 page not served");
});

await browser.close();

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("smoke tests passed");
