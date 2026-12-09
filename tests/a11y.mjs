import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const BASE = process.env.SMOKE_URL || "http://127.0.0.1:8080";
const pages = [
  "/",
  "/en/",
  "/modules/01-why-okf-and-architecture.html",
  "/en/modules/01-why-okf-and-architecture.html",
  "/references/lessons/course-overview.html",
  "/en/references/lessons/course-overview.html",
  "/references/lessons/course-studio.html?lesson=0",
  "/en/references/lessons/course-studio.html?lesson=0",
  "/viz.html",
  "/en/viz.html",
  "/changelog.html",
  "/certificate.html",
  "/en/certificate.html",
  "/references/glossary.html",
  "/en/references/glossary.html",
  "/showcase/metrics/mrr.html",
  "/does-not-exist",
];

const browser = await chromium.launch();
let failures = 0;
for (const path of pages) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${BASE}${path}`, { waitUntil: "load", timeout: 20000 });
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  console.log(`\n== ${path}: ${results.violations.length} violations`);
  for (const v of results.violations) {
    console.log(`- [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes)`);
    for (const node of v.nodes.slice(0, 3)) console.log(`    ${node.target.join(" ")}`);
  }
  if (results.violations.length) failures += 1;
  await page.close();
  await context.close();
}
await browser.close();
if (failures) {
  console.error(`a11y tests failed on ${failures} page(s)`);
  process.exit(1);
}
console.log("accessibility tests passed");
