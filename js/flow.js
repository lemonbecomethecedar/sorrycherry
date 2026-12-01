/* ============================================================
   FOR CHERRI — screen flow
   One guarded entry point for moving between the three pages.
   ============================================================ */

(function () {
  "use strict";

  var body = document.body;
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-panel]"));
  var current = body.getAttribute("data-screen") || "intro";

  function find(name) {
    for (var i = 0; i < panels.length; i += 1) {
      if (panels[i].getAttribute("data-panel") === name) return panels[i];
    }
    return null;
  }

  function sync(active) {
    panels.forEach(function (panel) {
      var on = panel === active;
      panel.classList.toggle("is-active", on);
      if (on) {
        panel.removeAttribute("inert");
        panel.removeAttribute("aria-hidden");
      } else {
        panel.setAttribute("inert", "");
        panel.setAttribute("aria-hidden", "true");
      }
    });
  }

  function show(name) {
    var next = find(name);
    if (!next || name === current) return false;

    var previous = current;
    current = name;
    body.setAttribute("data-screen", name);
    sync(next);

    document.dispatchEvent(
      new CustomEvent("fc:screenchange", {
        detail: { from: previous, to: name }
      })
    );

    window.setTimeout(function () {
      try {
        next.focus({ preventScroll: true });
      } catch (error) {
        next.focus();
      }
    }, 240);

    return true;
  }

  sync(find(current));

  window.FC = window.FC || {};
  window.FC.flow = {
    show: show,
    current: function () {
      return current;
    }
  };
})();
