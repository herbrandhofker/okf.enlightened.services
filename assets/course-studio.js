function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlightTokens(text) {
  return escapeHtml(text)
    .replace(/index\.md/g, '<button type="button" class="tok tok-index" data-tok="index">index.md</button>')
    .replace(/log\.md/g, '<button type="button" class="tok tok-log" data-tok="log">log.md</button>');
}

function cardDetailHtml(card) {
  let html = `<h4>${escapeHtml(card.detailTitle)}</h4><p>${escapeHtml(card.detailBody)}</p>`;
  if (card.example) {
    html += `<div class="card-example"><div class="card-example-label">📄 Voorbeeld</div><pre>${escapeHtml(card.example)}</pre></div>`;
  }
  return html;
}

function noteHtml(item) {
  return `<p>${item.note}</p>` +
    (item.prompt ? '<button class="prompt-btn" type="button">Prompt</button>' : '');
}

function wirePromptButton(container, prompt) {
  const button = container.querySelector(".prompt-btn");
  if (!button) return;
  button.onclick = (e) => {
    e.stopPropagation();
    showPromptPopup(prompt, button);
  };
}

const PROGRESS_KEY = "okf-course-progress-v2";
const LEGACY_PROGRESS_KEY = "okf-course-progress-v1";
try { localStorage.removeItem(LEGACY_PROGRESS_KEY); } catch {}
function loadProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; } catch { return {}; }
}
function saveProgress(p) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
}

const TOKEN_INFO = {
  index: {
    title: "index.md — inhoudsopgave",
    body: "index.md is een gereserveerde naam: de inhoudsopgave van een map. Je ziet welke onderwerpen erin staan en waar ze te vinden zijn. Niet verplicht in elke map, wel aanbevolen. De index.md in de hoofdmap is sterk aanbevolen—ontbreekt hij, dan waarschuwt de validator (W125). In een submap heeft hij geen etiket.",
    example: "# Tabellen\n\n* [Klantabonnementen](klantabonnementen.md) - Eén rij per abonnement.\n* [Betalingen](betalingen.md) - Eén rij per betaling."
  },
  log: {
    title: "log.md — wijzigingsdagboek",
    body: "log.md is een gereserveerde naam: het wijzigingsdagboek. Het houdt in gewone taal bij wat er is veranderd: nieuwe kennis, vervangen kennis, en wanneer. De nieuwste datum staat bovenaan. Een log.md heeft nooit een etiket.",
    example: "# Wijzigingsdagboek\n\n## 2026-12-07\n* **Nieuw**: Klantabonnementen toegevoegd.\n* **Verouderd**: Oude omzetdefinitie vervangen.\n\n## 2026-11-20\n* **Start**: Kennisbundel opgezet."
  },
  human: {
    title: "human:naam — een echt persoon",
    body: "Alleen human: telt als human-reviewed. Gebruik dit nooit voor een tool of een verzonnen naam.",
    example: "verified:\n  - by: human:alice\n    at: 2026-11-22T09:30:00Z"
  },
  team: {
    title: "team:naam — een team",
    body: "Een team is nuttig, maar geen persoon die tekent. Het telt als machine-confirmed.",
    example: "author: team:finance"
  },
  process: {
    title: "process:naam — automatische controle",
    body: "Een script of geplande controle. Het telt als machine-confirmed.",
    example: "verified:\n  - by: process:nachtcontrole\n    at: 2026-11-21T02:00:00Z"
  },
  tool: {
    title: "tool/versie — AI of script",
    body: "De naam vóór de slash is vrij: dat is je tool of model. Het telt als machine-confirmed.",
    example: "generated:\n  by: ai-hulp/versie-4"
  },
  "source-id": {
    title: "id — vaste naam van de bron",
    body: "Een korte, vaste naam die je zelf kiest. Gebruik dezelfde naam in de voetnoot.",
    example: "sources:\n  - id: omzetbeleid"
  },
  "source-resource": {
    title: "resource — waar staat de bron?",
    body: "Een link of pad naar de plek waar de bron staat, bijvoorbeeld een wiki, dashboard of bestand.",
    example: "resource: https://wiki.novapay.example/omzetbeleid"
  },
  "source-title": {
    title: "title — leesbare naam",
    body: "De naam die mensen te zien krijgen. Handig voor wie de bron later opzoekt.",
    example: "title: Omzetbeleid v4"
  },
  "source-footnote": {
    title: "[^id] — verwijzing in de tekst",
    body: "Een voetnoot verwijst naar de bron met dat id. Zo zie je precies welke zin uit welke bron komt.",
    example: "De MRR laat eenmalige kosten weg.[^omzetbeleid]"
  },
  "metric-example": {
    title: "Metriek — een meetbaar cijfer",
    body: "Een metriek beschrijft één cijfer: wat het betekent en hoe je het berekent. Bijvoorbeeld de maandelijkse omzet.",
    example: "---\ntype: Metriek\ntitle: Maandelijkse omzet\ndescription: De omzet van alle actieve abonnementen in één maand.\n---\n\n# Definitie\nDe maandelijkse omzet is het totaal van de maandbedragen\nvan alle actieve abonnementen.\n\n# Berekening\nTel de maandbedragen op. Gratis proefmaanden tellen niet mee."
  },
  "attested-location": {
    title: "Waar staat een Attested Computation?",
    body: "De computation is kennis: een .md-bestand in computations/. De executor en attester zijn gereedschap: scripts onder references/. Eén script kan door meerdere berekeningen gebruikt worden.",
    example: "kennisbank/\n├── computations/                      ← kennis: de berekening\n│   └── monthly-recurring-revenue.md\n├── metrics/                           ← kennis: de definitie\n│   └── mrr.md\n└── references/                        ← gereedschap: scripts\n    ├── executors/run_sqlite.py        ← voert uit\n    └── attesters/sqlite_sql_attester.py ← controleert"
  }
};

const tokenPopup = document.getElementById("token-popup");
let popupAnchor = null;
let popupRule = -1;
const popupSheet = new CSSStyleSheet();
document.adoptedStyleSheets = [...document.adoptedStyleSheets, popupSheet];

function setPopupStyles(css) {
  if (popupRule >= 0) popupSheet.deleteRule(popupRule);
  popupRule = popupSheet.insertRule(`#token-popup{${css}}`, popupSheet.cssRules.length);
}

function placePopup(anchor) {
  const rect = anchor.getBoundingClientRect();
  const width = Math.min(600, window.innerWidth - 24);
  const widthPx = width + "px";
  const leftPx = Math.max(12, Math.min(window.innerWidth - width - 12, rect.left)) + "px";
  setPopupStyles(`width:${widthPx};left:${leftPx};`);
  const height = tokenPopup.offsetHeight;
  let top = rect.bottom + 8;
  if (top + height > window.innerHeight - 12) {
    top = Math.max(12, rect.top - height - 8);
  }
  setPopupStyles(`width:${widthPx};left:${leftPx};top:${top}px;`);
}

function showPromptPopup(text, anchor) {
  tokenPopup.innerHTML = `<h4>Prompt</h4><p>${escapeHtml(text)}</p>`;
  tokenPopup.hidden = false;
  placePopup(anchor);
  popupAnchor = anchor;
  tokenPopup.focus({ preventScroll: true });
}

function closePopup() {
  if (tokenPopup.hidden) return;
  tokenPopup.hidden = true;
  if (popupAnchor) {
    popupAnchor.focus({ preventScroll: true });
    popupAnchor = null;
  }
}

document.addEventListener("click", (e) => {
  const tok = e.target.closest(".tok");
  if (tok) {
    e.preventDefault();
    const info = TOKEN_INFO[tok.dataset.tok];
    if (!info) return;
    tokenPopup.innerHTML = `<h4>${info.title}</h4><p>${info.body}</p>` +
      (info.example ? `<pre class="token-example">${escapeHtml(info.example)}</pre>` : "");
    tokenPopup.hidden = false;
    placePopup(tok);
    popupAnchor = tok;
    tokenPopup.focus({ preventScroll: true });
    return;
  }
  if (!e.target.closest("#token-popup")) closePopup();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closePopup();
});

async function boot() {
  const params = new URLSearchParams(window.location.search);
  const courseProgress = loadProgress();
  const rawLesson = params.get("lesson");
  const savedLesson = Number(courseProgress.lastLesson);
  const lessonId = rawLesson !== null && rawLesson !== ""
    ? Number(rawLesson)
    : (Number.isFinite(savedLesson) && courseProgress.lastLesson !== undefined ? savedLesson : 0);
  const resp = await fetch("lessons-manifest.json");
  const manifest = await resp.json();

  const switcher = document.getElementById("lesson-switcher");
  manifest.lessons.forEach((l, idx) => {
    if (l.id === 8) {
      const sep = document.createElement("span");
      sep.className = "topbar-sep";
      switcher.appendChild(sep);
    }
    const isLab = l.id >= 8;
    const a = document.createElement("a");
    a.href = `?lesson=${l.id}`;
    a.id = `switch-lesson-${l.id}`;
    const baseLabel = l.shortLabel || (isLab ? `Lab ${l.id - 7}` : `Les ${l.id}`);
    const done = !!courseProgress[l.id]?.completed;
    a.className = "lesson-switch" + (isLab ? " lab-pill" : "") + (l.id === lessonId ? " current" : "") + (done ? " done" : "");
    if (l.id === lessonId) a.setAttribute("aria-current", "page");
    a.dataset.label = baseLabel;
    a.textContent = baseLabel + (done ? " ✓" : "");
    a.title = l.title;
    switcher.appendChild(a);
  });

  const sep = document.createElement("span");
  sep.className = "topbar-sep";
  switcher.appendChild(sep);
  const introLink = document.createElement("a");
  introLink.className = "lesson-switch";
  introLink.href = "../../index.html";
  introLink.textContent = "📖 Introductie";
  switcher.appendChild(introLink);
  const overviewLink = document.createElement("a");
  overviewLink.className = "lesson-switch";
  overviewLink.href = "course-overview.html";
  overviewLink.textContent = "🏠 Overzicht";
  switcher.appendChild(overviewLink);

  const lesson = manifest.lessons.find(l => l.id === lessonId) || manifest.lessons[0];
  const rawSlide = params.get("slide");
  const resumeSlide = (Number(courseProgress.lastLesson) === lesson.id)
    ? Number(courseProgress.lastSlide)
    : 0;
  const startSlide = rawSlide ? Number(rawSlide) : (resumeSlide || 1);
  document.title = `${lesson.title} — OKF Studio`;
  document.getElementById("lesson-title").textContent = lesson.title;

  const noticeEl = document.getElementById("lesson-notice");
  if (lesson.notice) {
    noticeEl.innerHTML = lesson.notice;
    noticeEl.hidden = false;
  }

  // Map every clickable slide element to its slide index, so each
  // explanation can be shown beside the slide it belongs to.
  const idToSlide = new Map();
  lesson.slides.forEach((sl, idx) => {
    idToSlide.set(`nav-${idx + 1}`, idx);
    (sl.cards || []).forEach(c => idToSlide.set(c.id, idx));
    if (sl.codeInspector) sl.codeInspector.buttons.forEach(b => idToSlide.set(b.id, idx));
    (sl.tabs || []).forEach(t => idToSlide.set(t.id, idx));
    (sl.quiz || []).forEach(q => q.options.forEach(o => idToSlide.set(o.id, idx)));
  });

  const stepsBySlide = new Map();
  (lesson.steps || []).forEach((step, stepIndex) => {
    let idx = idToSlide.get(String(step.click || "").replace(/^#/, ""));
    if (idx === undefined) {
      for (const extra of step.extraClicks || []) {
        const candidate = idToSlide.get(String(extra).replace(/^#/, ""));
        if (candidate !== undefined) { idx = candidate; break; }
      }
    }
    if (idx === undefined) return;
    if (!stepsBySlide.has(idx)) stepsBySlide.set(idx, []);
    stepsBySlide.get(idx).push({ step, stepIndex: stepIndex + 1 });
  });

  const nav = document.getElementById("slide-nav");
  const root = document.getElementById("slides-root");

  lesson.slides.forEach((sl, idx) => {
    const sNum = idx + 1;
    const pill = document.createElement("button");
    pill.className = "nav-pill" + (sNum === 1 ? " active" : "");
    pill.id = `nav-${sNum}`;
    if (sNum === 1) pill.setAttribute("aria-current", "step");
    pill.textContent = sl.nav;
    pill.onclick = () => window.goSlide(sNum);
    nav.appendChild(pill);

    const sec = document.createElement("section");
    sec.className = "slide" + (sNum === 1 ? " active" : "");
    sec.id = `slide-${sNum}`;

    const promptText = sl.prompt;

    let inner = `
      <div class="slide-header">
        <div class="slide-kicker">${lesson.kicker} · Deel ${sNum} van ${lesson.slides.length}</div>
        <h2 tabindex="-1">${sl.heading}</h2>
        <p>${sl.intro}</p>
        ${sl.prompt ? '<button class="prompt-btn slide-prompt" type="button">Prompt</button>' : ''}
      </div>
    `;

    if (sl.cards) {
      const detailId = `cards-detail-${sNum}`;
      inner += `<div class="grid-3">` + sl.cards.map((c, cIdx) => `
        <div class="card ${cIdx === 0 ? 'selected' : ''}" id="${c.id}" data-s="${sNum}" data-cidx="${cIdx}">
          <span class="pill pill-${c.badgeTone}">${c.badge}</span>
          <h3>${c.title}</h3>
          <p>${c.summary}</p>
          ${(c.prompt || c.detailTitle === "Prompt") && !c.noPrompt ? '<button class="prompt-btn" type="button">Prompt</button>' : ''}
        </div>
      `).join("") + `</div>
      <div class="detail-box" id="${detailId}">
        ${cardDetailHtml(sl.cards[0])}
      </div>`;
    }

    if (sl.codeInspector) {
      const ci = sl.codeInspector;
      const firstGrp = ci.buttons[0].id;
      inner += `<div class="grid-2">
        <div class="dim-list">` + ci.buttons.map((b, bIdx) => `
          <button class="dim-btn ${bIdx === 0 ? 'selected' : ''}" id="${b.id}" data-s="${sNum}" data-bidx="${bIdx}">
            ${b.label}
          </button>
        `).join("") + `</div>
        <div>
          <pre class="code-view" id="ci-code-${sNum}">` + ci.lines.map(ln =>
            `<span class="code-line ${ln.grp === firstGrp ? 'hl' : ''}" data-grp="${ln.grp}">${highlightTokens(ln.text)}</span>`
          ).join("") + `</pre>
          <div class="detail-box" id="ci-note-${sNum}">
            ${noteHtml(ci.buttons[0])}
          </div>
        </div>
      </div>`;
    }

    if (sl.tabs) {
      inner += `<div class="tabs">` + sl.tabs.map((t, tIdx) => `
        <button class="tab-btn ${tIdx === 0 ? 'active' : ''}" id="${t.id}" data-s="${sNum}" data-tidx="${tIdx}">
          ${t.label}
        </button>
      `).join("") + `</div>
      <pre class="code-view" id="tab-code-${sNum}">${escapeHtml(sl.tabs[0].code)}</pre>
      <div class="detail-box" id="tab-note-${sNum}"><p>${sl.tabs[0].note}</p></div>`;
    }

    if (sl.quiz) {
      inner += sl.quiz.map((qObj, qIdx) => `
        <div class="quiz-q" data-quiz-key="${sNum}:${qIdx}">
          <h4>${escapeHtml(qObj.q)}</h4>
          <div class="quiz-opts">` + qObj.options.map(o => `
            <button class="quiz-opt" id="${o.id}" data-correct="${o.correct}" data-fb="fb-${sNum}-${qIdx}">
              ${escapeHtml(o.text)}
            </button>
          `).join("") + `</div>
          <div class="quiz-fb" id="fb-${sNum}-${qIdx}" role="status" aria-live="polite" aria-atomic="true" hidden>✓ ${escapeHtml(qObj.feedback)}</div>
          <div class="quiz-wrong" id="fw-${sNum}-${qIdx}" role="status" aria-live="polite" aria-atomic="true" hidden></div>
        </div>
      `).join("") +
        `<button class="quiz-reset" type="button" data-quiz-reset>Quiz opnieuw doen</button>`;
    }

    if (sl.showVizButton) {
      inner += `<a class="cta-graph" id="btn-open-viz" href="../../viz.html">🕸️ Open Live OKF Knowledge Graph (viz.html) ➔</a>`;
    }

    if (sl.cta) {
      inner += `<button class="cta-graph" data-slide="${sl.cta.slide}">${escapeHtml(sl.cta.label)}</button>`;
    }

    const slideExplanations = stepsBySlide.get(idx) || [];
    if (slideExplanations.length) {
      inner += `<details class="explanation"><summary>📖 Uitleg bij deze dia</summary>` +
        slideExplanations.map(({ step }) =>
          `<div class="explanation-step">
             <span class="explanation-step-badge">${escapeHtml(step.badge || "")}</span>
             <p class="explanation-text">${escapeHtml(step.explanation || "")}</p>
           </div>`
        ).join("") +
        `</details>`;
    }

    sec.innerHTML = inner;

    root.appendChild(sec);

    sec.querySelectorAll("[data-slide]").forEach((btn) => {
      btn.addEventListener("click", () => window.goSlide(Number(btn.dataset.slide)));
    });

    const slidePromptBtn = sec.querySelector(".slide-prompt");
    if (slidePromptBtn) {
      slidePromptBtn.onclick = (e) => {
        e.stopPropagation();
        showPromptPopup(promptText, slidePromptBtn);
      };
    }

    // Wire events
    if (sl.cards) {
      sl.cards.forEach((c) => {
        const el = sec.querySelector(`#${c.id}`);
        el.onclick = () => {
          sl.cards.forEach(other => sec.querySelector(`#${other.id}`).classList.remove("selected"));
          el.classList.add("selected");
          sec.querySelector(`#cards-detail-${sNum}`).innerHTML = cardDetailHtml(c);
        };
        const promptBtn = el.querySelector(".prompt-btn");
        if (promptBtn) {
          promptBtn.onclick = (e) => {
            e.stopPropagation();
            showPromptPopup(c.prompt ?? c.detailBody, promptBtn);
          };
        }
      });
    }
    if (sl.codeInspector) {
      sl.codeInspector.buttons.forEach((b) => {
        const el = sec.querySelector(`#${b.id}`);
        el.onclick = () => {
          sl.codeInspector.buttons.forEach(other => sec.querySelector(`#${other.id}`).classList.remove("selected"));
          el.classList.add("selected");
          sec.querySelectorAll(`#ci-code-${sNum} .code-line`).forEach(ln => {
            ln.classList.toggle("hl", ln.dataset.grp === b.id);
          });
          const noteEl = sec.querySelector(`#ci-note-${sNum}`);
          noteEl.innerHTML = noteHtml(b);
          wirePromptButton(noteEl, b.prompt);
        };
      });
      wirePromptButton(sec.querySelector(`#ci-note-${sNum}`), sl.codeInspector.buttons[0].prompt);
    }
    if (sl.tabs) {
      sl.tabs.forEach((t) => {
        const el = sec.querySelector(`#${t.id}`);
        el.onclick = () => {
          sl.tabs.forEach(other => sec.querySelector(`#${other.id}`).classList.remove("active"));
          el.classList.add("active");
          sec.querySelector(`#tab-code-${sNum}`).textContent = t.code;
          sec.querySelector(`#tab-note-${sNum}`).innerHTML = `<p>${t.note}</p>`;
        };
      });
    }
    if (sl.quiz) {
      const lessonKey = String(lesson.id);
      sec.querySelectorAll(".quiz-opt").forEach(btn => {
        btn.onclick = () => {
          btn.parentElement.querySelectorAll(".quiz-opt").forEach(sib => sib.classList.remove("correct", "wrong"));
          const ok = btn.dataset.correct === "true";
          const quizKey = btn.closest(".quiz-q").dataset.quizKey;
          const fb = document.getElementById(btn.dataset.fb);
          const wrong = document.getElementById(`fw-${quizKey.replace(":", "-")}`);
          const correctOption = btn.parentElement.querySelector('.quiz-opt[data-correct="true"]');
          const correctText = correctOption ? correctOption.textContent.trim() : "";
          btn.classList.add(ok ? "correct" : "wrong");
          fb.hidden = !ok;
          if (wrong) {
            wrong.textContent = ok ? "" : `Nog niet. Het juiste antwoord is: “${correctText}”.`;
            wrong.hidden = ok;
          }

          const p = loadProgress();
          p[lessonKey] = p[lessonKey] || { visited: [] };
          p[lessonKey].quiz = p[lessonKey].quiz || {};
          // A correct answer stays scored even if a wrong option is clicked later.
          if (ok || !p[lessonKey].quiz[quizKey]) p[lessonKey].quiz[quizKey] = ok;
          saveProgress(p);
          updateQuizScore();
        };
      });

      const saved = loadProgress()[lessonKey]?.quiz || {};
      sec.querySelectorAll(".quiz-q").forEach(qEl => {
        if (!saved[qEl.dataset.quizKey]) return;
        const correct = qEl.querySelector('.quiz-opt[data-correct="true"]');
        if (correct) correct.classList.add("correct");
        const fb = qEl.querySelector(".quiz-fb");
        if (fb) fb.hidden = false;
      });

      const reset = sec.querySelector("[data-quiz-reset]");
      if (reset) reset.addEventListener("click", () => {
        const p = loadProgress();
        p[lessonKey] = p[lessonKey] || { visited: [] };
        p[lessonKey].quiz = {};
        saveProgress(p);
        sec.querySelectorAll(".quiz-opt").forEach(option => option.classList.remove("correct", "wrong"));
        sec.querySelectorAll(".quiz-fb, .quiz-wrong").forEach(el => { el.hidden = true; });
        sec.querySelectorAll(".quiz-wrong").forEach(el => { el.textContent = ""; });
        updateQuizScore();
      });
    }
  });

  let currentSlide = 1;
  const totalSlides = lesson.slides.length;
  const totalQuizQuestions = lesson.slides.reduce((n, sl) => n + ((sl.quiz || []).length), 0);
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnComplete = document.getElementById("btn-complete");
  const progressEl = document.getElementById("slide-progress");
  const quizScoreEl = document.getElementById("quiz-score");

  function markVisited(n) {
    const p = loadProgress();
    const key = String(lesson.id);
    p[key] = p[key] || { visited: [] };
    const visited = new Set(
      (Array.isArray(p[key].visited) ? p[key].visited : [])
        .map(Number)
        .filter(x => Number.isInteger(x) && x >= 1 && x <= totalSlides)
    );
    visited.add(n);
    p[key].visited = [...visited].sort((a, b) => a - b);
    p[key].lastSlide = n;
    p.lastLesson = lesson.id;
    p.lastSlide = n;
    saveProgress(p);
  }

  function updateCompleteButton() {
    const done = !!loadProgress()[String(lesson.id)]?.completed;
    btnComplete.textContent = done ? "✓ Voltooid" : "Markeer als voltooid";
    btnComplete.classList.toggle("done", done);
  }

  function updateSwitcherProgress() {
    const p = loadProgress();
    document.querySelectorAll(".lesson-switch").forEach(a => {
      if (!a.id || !a.id.startsWith("switch-lesson-")) return;
      const id = Number(a.id.replace("switch-lesson-", ""));
      const done = !!p[id]?.completed;
      const base = a.dataset.label || a.textContent.replace(/ ✓$/, "");
      a.dataset.label = base;
      a.textContent = base + (done ? " ✓" : "");
      a.classList.toggle("done", done);
    });
  }

  function syncCourseCompletion(p) {
    const all = manifest.lessons.every(l => p[l.id]?.completed);
    if (all && !p.courseCompletedAt) p.courseCompletedAt = new Date().toISOString();
    if (!all) delete p.courseCompletedAt;
  }

  function nextUnfinishedLesson() {
    const p = loadProgress();
    const open = manifest.lessons.filter(l => l.id !== lesson.id && !p[l.id]?.completed);
    return open.find(l => l.id > lesson.id) || open[0] || null;
  }

  function updateQuizScore() {
    if (!totalQuizQuestions) {
      quizScoreEl.hidden = true;
      return;
    }
    const p = loadProgress()[String(lesson.id)] || {};
    const correct = Object.values(p.quiz || {}).filter(Boolean).length;
    quizScoreEl.hidden = false;
    quizScoreEl.textContent = `Quiz: ${correct}/${totalQuizQuestions}`;
  }

  function updateFooter(n) {
    currentSlide = n;
    progressEl.textContent = `Dia ${n} van ${totalSlides} · ${Math.round(n / totalSlides * 100)}%`;
    btnPrev.disabled = n <= 1;
    btnNext.disabled = false;
    if (n >= totalSlides) {
      const unfinished = nextUnfinishedLesson();
      btnNext.textContent = unfinished
        ? (unfinished.id >= 8 ? "Volgende onvoltooide lab →" : "Volgende onvoltooide les →")
        : "Naar overzicht →";
    } else {
      btnNext.textContent = "Volgende →";
    }
    updateCompleteButton();
    updateQuizScore();
  }

  window.goSlide = (n) => {
    const target = Math.max(1, Math.min(totalSlides, n));
    document.querySelectorAll(".slide").forEach((el, i) => el.classList.toggle("active", i + 1 === target));
    document.querySelectorAll(".nav-pill").forEach((el, i) => {
      const active = i + 1 === target;
      el.classList.toggle("active", active);
      if (active) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });
    markVisited(target);
    updateFooter(target);
    const heading = document.querySelector(`#slide-${target} h2`);
    if (heading) heading.focus();
  };

  btnPrev.onclick = () => window.goSlide(currentSlide - 1);
  btnNext.onclick = () => {
    if (currentSlide >= totalSlides) {
      const p = loadProgress();
      const key = String(lesson.id);
      p[key] = p[key] || { visited: [] };
      p[key].completed = true;
      syncCourseCompletion(p);
      saveProgress(p);
      updateSwitcherProgress();
      const unfinished = nextUnfinishedLesson();
      if (unfinished) window.location.href = `course-studio.html?lesson=${unfinished.id}`;
      else window.location.href = "course-overview.html";
      return;
    }
    window.goSlide(currentSlide + 1);
  };
  btnComplete.onclick = () => {
    const p = loadProgress();
    const key = String(lesson.id);
    p[key] = p[key] || { visited: [] };
    p[key].completed = !p[key].completed;
    syncCourseCompletion(p);
    saveProgress(p);
    updateCompleteButton();
    updateSwitcherProgress();
    updateFooter(currentSlide);
  };

  updateFooter(1);
  updateSwitcherProgress();
  if (startSlide > 1) window.goSlide(startSlide);
  else markVisited(1);

  document.addEventListener("keydown", (e) => {
    if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable='true']")) return;
    if (e.key === "ArrowRight") window.goSlide(currentSlide + 1);
    if (e.key === "ArrowLeft") window.goSlide(currentSlide - 1);
  });

  const hint = document.getElementById("ux-hint");
  if (localStorage.getItem("okf-hide-ux-hint") === "1") hint.hidden = true;
  document.getElementById("ux-hint-close").onclick = () => {
    hint.hidden = true;
    localStorage.setItem("okf-hide-ux-hint", "1");
  };


  window.__studioReady = true;
}

boot();
