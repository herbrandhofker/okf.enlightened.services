(function () {
  "use strict";

  const LANG = document.documentElement.lang === "en" ? "en" : "nl";
  const INDEX_URL = LANG === "en" ? "/en/search-index.json" : "/search-index.json";
  const COPY = LANG === "en"
    ? {
        start: "Type a search term to get started.",
        loading: "Searching…",
        result: (count, query) => `${count} result${count === 1 ? "" : "s"} for “${query}”.`,
        empty: (query) => `No results for “${query}”. Try a shorter term or browse the course overview.`,
        error: "The search index could not be loaded. Please try again.",
      }
    : {
        start: "Typ een zoekterm om te beginnen.",
        loading: "Bezig met zoeken…",
        result: (count, query) => `${count} ${count === 1 ? "resultaat" : "resultaten"} voor “${query}”.`,
        empty: (query) => `Geen resultaten voor “${query}”. Probeer een kortere term of bekijk het cursusoverzicht.`,
        error: "De zoekindex kon niet worden geladen. Probeer het opnieuw.",
      };

  const form = document.getElementById("search-form");
  const input = document.getElementById("search-input");
  const status = document.getElementById("search-status");
  const list = document.getElementById("search-results");
  let entriesPromise = null;
  let timer = 0;

  function loadEntries() {
    if (!entriesPromise) {
      entriesPromise = fetch(INDEX_URL, { credentials: "same-origin" })
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then((entries) => (Array.isArray(entries) ? entries : []));
    }
    return entriesPromise;
  }

  function normalise(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function termsFor(query) {
    return [...new Set(normalise(query).split(/\s+/).filter((term) => term.length > 1))];
  }

  function occurrences(haystack, needle) {
    let count = 0;
    let position = haystack.indexOf(needle);
    while (position !== -1 && count < 8) {
      count += 1;
      position = haystack.indexOf(needle, position + needle.length);
    }
    return count;
  }

  function score(entry, query, terms) {
    const title = normalise(entry.title);
    const description = normalise(entry.description);
    const text = normalise(entry.text);
    const phrase = normalise(query);
    let total = 0;
    if (title.includes(phrase)) total += 40;
    if (description.includes(phrase)) total += 16;
    if (text.includes(phrase)) total += 8;
    for (const term of terms) {
      if (title === term) total += 30;
      else if (title.startsWith(term)) total += 18;
      else if (title.includes(term)) total += 12;
      if (description.includes(term)) total += 5;
      total += occurrences(text, term);
    }
    return total;
  }

  function snippet(entry, terms) {
    const description = String(entry.description || "").trim();
    const text = String(entry.text || "").trim();
    if (description && terms.some((term) => normalise(description).includes(term))) return description;
    if (!text) return description;
    const lower = normalise(text);
    const hit = terms.map((term) => lower.indexOf(term)).filter((index) => index >= 0).sort((a, b) => a - b)[0];
    if (hit === undefined) return text.slice(0, 220) + (text.length > 220 ? "…" : "");
    const start = Math.max(0, hit - 90);
    const end = Math.min(text.length, hit + 150);
    return (start > 0 ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
  }

  function appendHighlighted(parent, value, terms) {
    const original = String(value || "");
    if (!terms.length) {
      parent.textContent = original;
      return;
    }
    const lower = original.toLowerCase();
    const ranges = [];
    for (const term of terms) {
      let position = lower.indexOf(term);
      while (position !== -1) {
        ranges.push([position, position + term.length]);
        position = lower.indexOf(term, position + term.length);
      }
    }
    ranges.sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const range of ranges) {
      const last = merged[merged.length - 1];
      if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
      else merged.push(range.slice());
    }
    let cursor = 0;
    for (const [start, end] of merged) {
      if (start > cursor) parent.append(document.createTextNode(original.slice(cursor, start)));
      const mark = document.createElement("mark");
      mark.textContent = original.slice(start, end);
      parent.append(mark);
      cursor = end;
    }
    if (cursor < original.length) parent.append(document.createTextNode(original.slice(cursor)));
  }

  function render(entries, query) {
    list.replaceChildren();
    const terms = termsFor(query);
    const ranked = entries
      .map((entry) => ({ entry, score: score(entry, query, terms) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
      .slice(0, 20);

    status.textContent = ranked.length ? COPY.result(ranked.length, query) : COPY.empty(query);
    for (const { entry } of ranked) {
      const item = document.createElement("li");
      item.className = "search-result";

      const heading = document.createElement("h2");
      const link = document.createElement("a");
      link.href = entry.url;
      appendHighlighted(link, entry.title, terms);
      heading.append(link);

      const text = document.createElement("p");
      text.className = "search-snippet";
      appendHighlighted(text, snippet(entry, terms), terms);

      const meta = document.createElement("p");
      meta.className = "search-meta";
      if (entry.type) {
        const type = document.createElement("span");
        type.className = "search-type";
        type.textContent = entry.type;
        meta.append(type, document.createTextNode(" "));
      }
      meta.append(document.createTextNode(entry.url));

      item.append(heading, text, meta);
      list.append(item);
    }
  }

  async function runSearch(query) {
    const clean = query.trim();
    const url = new URL(window.location.href);
    if (clean) url.searchParams.set("q", clean);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    if (!clean) {
      list.replaceChildren();
      status.textContent = COPY.start;
      return;
    }
    status.textContent = COPY.loading;
    try {
      const entries = await loadEntries();
      if (input.value.trim() !== clean) return;
      render(entries, clean);
    } catch (error) {
      console.error(error);
      list.replaceChildren();
      status.textContent = COPY.error;
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runSearch(input.value);
  });

  input.addEventListener("input", () => {
    window.clearTimeout(timer);
    const value = input.value;
    timer = window.setTimeout(() => runSearch(value), 140);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    event.preventDefault();
    input.focus();
    input.select();
  });

  const initial = new URLSearchParams(window.location.search).get("q") || "";
  input.value = initial;
  if (initial.trim()) runSearch(initial);
  else status.textContent = COPY.start;
})();
