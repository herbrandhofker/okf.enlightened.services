(function () {
  "use strict";

  const KEY = "okf-language";
  const VALID = new Set(["nl", "en"]);

  function readStored() {
    try {
      const value = localStorage.getItem(KEY);
      return VALID.has(value) ? value : null;
    } catch (error) {
      return null;
    }
  }

  function store(lang) {
    if (!VALID.has(lang)) return;
    try {
      localStorage.setItem(KEY, lang);
    } catch (error) {
      /* Private mode or blocked storage: keep the current page. */
    }
  }

  const params = new URLSearchParams(window.location.search);
  const requested = params.get("lang");
  if (VALID.has(requested)) {
    store(requested);
    params.delete("lang");
    const query = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : "") + window.location.hash);
  }

  /* A manual language switch always wins over the browser preference. */
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[hreflang]");
    if (!link) return;
    store(link.getAttribute("hreflang"));
  });

  /* Only the Dutch home page is redirected. Deep links stay where they are. */
  if (window.location.pathname !== "/" && window.location.pathname !== "/index.html") return;

  /* Search crawlers should keep seeing the canonical Dutch home page. */
  if (/googlebot|bingbot|duckduckbot|yandexbot|baiduspider|applebot/i.test(navigator.userAgent || "")) return;

  const stored = readStored();
  if (!stored) {
    try {
      if (new URL(document.referrer).pathname.startsWith("/en/")) return;
    } catch (error) {
      /* No usable referrer. */
    }
  }

  const browserLanguage = ((navigator.languages && navigator.languages[0]) || navigator.language || "nl").toLowerCase();
  const preferred = stored || (browserLanguage.startsWith("en") ? "en" : "nl");
  if (preferred !== "en") return;

  const target = new URL("/en/", window.location.origin);
  for (const [key, value] of params) {
    if (key !== "lang") target.searchParams.append(key, value);
  }
  target.hash = window.location.hash;
  window.location.replace(target.href);
})();
