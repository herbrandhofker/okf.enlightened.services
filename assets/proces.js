(function () {
  "use strict";

  /* Set before first paint so only the active step is visible. Without JS,
     every panel stays readable and the stepper is hidden by CSS. */
  document.documentElement.classList.add("js");

  function init() {
    var pipeline = document.getElementById("pipeline");
    if (!pipeline) return;

    var tabs = Array.prototype.slice.call(pipeline.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (tab) {
      return document.getElementById(tab.getAttribute("aria-controls"));
    });
    var prev = document.getElementById("prev");
    var next = document.getElementById("next");
    var status = document.getElementById("step-status");
    var total = tabs.length;
    var current = 0;

    function labelFor(index) {
      var label = tabs[index].querySelector(".label");
      return label ? label.textContent.trim() : tabs[index].textContent.trim();
    }

    function activate(index, options) {
      options = options || {};
      if (index < 0 || index >= total) return;
      current = index;

      tabs.forEach(function (tab, i) {
        var selected = i === index;
        tab.setAttribute("aria-selected", selected ? "true" : "false");
        tab.tabIndex = selected ? 0 : -1;
        tab.classList.toggle("is-done", i < index);
      });

      panels.forEach(function (panel, i) {
        if (panel) panel.classList.toggle("is-active", i === index);
      });

      pipeline.setAttribute("data-active", String(index + 1));
      status.textContent = "Stap " + (index + 1) + " van " + total + ": " + labelFor(index);
      prev.disabled = index === 0;
      next.disabled = index === total - 1;

      if (options.focusTab) tabs[index].focus();
      if (options.focusPanel && panels[index]) panels[index].focus();

      if (options.updateHash !== false) {
        var hash = "#stap-" + (index + 1);
        if (window.location.hash !== hash) {
          window.history.replaceState(null, "", hash);
        }
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activate(index);
      });

      tab.addEventListener("keydown", function (event) {
        var target = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          target = (index + 1) % total;
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          target = (index - 1 + total) % total;
        } else if (event.key === "Home") {
          target = 0;
        } else if (event.key === "End") {
          target = total - 1;
        }
        if (target !== null) {
          event.preventDefault();
          activate(target, { focusTab: true });
        }
      });
    });

    prev.addEventListener("click", function () {
      activate(current - 1, { focusPanel: true });
    });
    next.addEventListener("click", function () {
      activate(current + 1, { focusPanel: true });
    });

    var match = window.location.hash.match(/^#stap-([1-6])$/);
    activate(match ? Number(match[1]) - 1 : 0, { updateHash: false });

    window.addEventListener("hashchange", function () {
      var deepLink = window.location.hash.match(/^#stap-([1-6])$/);
      if (deepLink) {
        activate(Number(deepLink[1]) - 1, { updateHash: false });
      }
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (button) {
      button.addEventListener("click", function () {
        var text = button.getAttribute("data-copy") || "";
        var done = function () {
          var original = button.textContent;
          button.textContent = "Gekopieerd";
          window.setTimeout(function () {
            button.textContent = original;
          }, 1600);
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(done, function () {
            fallbackCopy(text, done);
          });
        } else {
          fallbackCopy(text, done);
        }
      });
    });
  }

  function fallbackCopy(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.className = "sr-only";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      done();
    } catch (error) {
      /* Clipboard is unavailable; leave the button unchanged. */
    }
    document.body.removeChild(area);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
