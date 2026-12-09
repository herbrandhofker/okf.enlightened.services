const lang = document.documentElement.lang.startsWith("en") ? "en" : "nl";
const PROGRESS_KEY = lang === "en" ? "okf-course-progress-en-v2" : "okf-course-progress-v2";
const MANIFEST_URL = lang === "en"
  ? "/en/references/lessons/lessons-manifest.json"
  : "/references/lessons/lessons-manifest.json";
const locale = lang === "en" ? "en-GB" : "nl-NL";
const labels = lang === "en"
  ? {
      noQuiz: "—",
      score: (correct, total) => `${correct} / ${total}`,
      date: (value) => new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(value)),
      exported: "Progress exported.",
      imported: "Progress imported. Reloading…",
      invalid: "That file is not a valid progress backup.",
      confirmReset: "Clear all course progress in this browser?",
      error: "Could not load the course manifest.",
    }
  : {
      noQuiz: "—",
      score: (correct, total) => `${correct} / ${total}`,
      date: (value) => new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(value)),
      exported: "Voortgang geëxporteerd.",
      imported: "Voortgang geïmporteerd. Herladen…",
      invalid: "Dit bestand is geen geldige voortgangsback-up.",
      confirmReset: "Alle cursusvoortgang in deze browser wissen?",
      error: "De cursusmanifest kon niet worden geladen.",
    };

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; } catch { return {}; }
}

function saveProgress(progress) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

function setStatus(text) {
  document.getElementById("status").textContent = text;
}

function showCertificate(progress, lessons, correct, totalQuiz) {
  const certificate = document.getElementById("certificate");
  const notYet = document.getElementById("not-yet");
  certificate.hidden = false;
  notYet.hidden = true;
  document.getElementById("cert-score").textContent = totalQuiz ? labels.score(correct, totalQuiz) : labels.noQuiz;
  document.getElementById("cert-date").textContent = labels.date(progress.courseCompletedAt);
}

async function main() {
  const progress = loadProgress();
  const response = await fetch(MANIFEST_URL);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const manifest = await response.json();
  const lessons = manifest.lessons;

  let totalQuiz = 0;
  let correct = 0;
  let completedLessons = 0;
  for (const lesson of lessons) {
    const state = progress[String(lesson.id)] || {};
    if (state.completed) completedLessons += 1;
    for (const slide of lesson.slides || []) {
      const questions = slide.quiz || [];
      totalQuiz += questions.length;
      for (let i = 0; i < questions.length; i += 1) {
        if (state.quiz?.[`${lesson.slides.indexOf(slide) + 1}:${i}`]) correct += 1;
      }
    }
  }
  correct = Math.min(correct, totalQuiz);

  document.getElementById("lesson-progress").textContent = `${completedLessons} / ${lessons.length}`;
  document.getElementById("quiz-progress").textContent = labels.score(correct, totalQuiz);

  const complete = completedLessons === lessons.length;
  if (complete) {
    if (!progress.courseCompletedAt) {
      progress.courseCompletedAt = new Date().toISOString();
      saveProgress(progress);
    }
    showCertificate(progress, lessons, correct, totalQuiz);
  }
}

document.getElementById("print").addEventListener("click", () => window.print());

document.getElementById("export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(loadProgress(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = lang === "en" ? "okf-progress.json" : "okf-voortgang.json";
  link.click();
  URL.revokeObjectURL(url);
  setStatus(labels.exported);
});

document.getElementById("import-btn").addEventListener("click", () => document.getElementById("import").click());
document.getElementById("import").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("invalid");
    saveProgress(data);
    setStatus(labels.imported);
    setTimeout(() => location.reload(), 500);
  } catch {
    setStatus(labels.invalid);
  }
});

document.getElementById("reset").addEventListener("click", () => {
  if (!confirm(labels.confirmReset)) return;
  localStorage.removeItem(PROGRESS_KEY);
  location.reload();
});

main().catch(() => setStatus(labels.error));
