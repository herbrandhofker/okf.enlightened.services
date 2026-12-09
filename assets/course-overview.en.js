const PROGRESS_KEY = "okf-course-progress-en-v2";
const LEGACY_PROGRESS_KEY = "okf-course-progress-en-v1";
try { localStorage.removeItem(LEGACY_PROGRESS_KEY); } catch {}

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; } catch { return {}; }
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function unitLabel(unit) {
  return unit.shortLabel || `Lesson ${unit.id}`;
}

function statusFor(unit, progress) {
  const p = progress[unit.id] || {};
  const visited = Array.isArray(p.visited)
    ? new Set(p.visited.map(Number).filter(n => Number.isInteger(n) && n > 0)).size
    : 0;
  const slides = unit.slides.length || 1;
  const pct = Math.min(100, Math.round(visited / slides * 100));
  if (p.completed) return { text: "✓ Completed", pct: 100, cls: "done" };
  if (visited > 0) return { text: `${pct}% viewed`, pct, cls: "started" };
  return { text: "Not started", pct: 0, cls: "" };
}

function cardFor(unit, progress) {
  const status = statusFor(unit, progress);
  const p = progress[unit.id];
  const slideParam = p && p.lastSlide && !p.completed ? `&slide=${p.lastSlide}` : "";
  const href = `course-studio.html?lesson=${unit.id}${slideParam}`;
  const action = status.cls === "done" ? "Review" : (status.pct > 0 ? "Continue" : "Start");

  const card = document.createElement("article");
  card.className = "card " + status.cls;
  card.innerHTML = `
    <div class="card-top">
      <span class="label">${escapeHtml(unitLabel(unit))}</span>
      <span class="status ${status.cls}">${escapeHtml(status.text)}</span>
    </div>
    <h3>${escapeHtml(unit.title)}</h3>
    <p>${escapeHtml(unit.kicker || "")}</p>
    <progress class="bar small" max="100" value="${status.pct}" aria-label="${escapeHtml(unit.title)}">${status.pct}%</progress>
    <a class="btn small" href="${href}">${action} →</a>
  `;
  return card;
}

(async function boot() {
  const progress = loadProgress();
  const response = await fetch("lessons-manifest.json");
  const manifest = await response.json();
  const units = manifest.lessons;
  const lessons = units;

  const lessonsEl = document.getElementById("lessons");
  lessons.forEach(u => lessonsEl.appendChild(cardFor(u, progress)));

  const completed = lessons.filter(u => progress[u.id] && progress[u.id].completed).length;
  const total = lessons.length;
  document.getElementById("progress-label").textContent = `${completed} / ${total} completed`;
  document.getElementById("progress-bar").value = Math.round(completed / total * 100);

  const lastLesson = Number(progress.lastLesson);
  if (Number.isFinite(lastLesson) && progress.lastSlide) {
    const resume = document.getElementById("resume");
    resume.href = `course-studio.html?lesson=${lastLesson}&slide=${progress.lastSlide}`;
    resume.hidden = false;
  }

  document.getElementById("reset").onclick = () => {
    if (confirm("Are you sure you want to clear all your progress?")) {
      localStorage.removeItem(PROGRESS_KEY);
      location.reload();
    }
  };
})();
