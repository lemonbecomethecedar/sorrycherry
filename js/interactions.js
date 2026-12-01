/* ============================================================
   FOR CHERRI — interactions
   Screen wiring, the typewriter hand-off, the envelope entry
   points, the glass-filter capability check and the highlight.
   ============================================================ */

(function () {
  "use strict";

  var doc = document;
  var app = doc.getElementById("app");
  var envelope = doc.getElementById("envelope");
  var enter = doc.getElementById("enter");

  function FC() {
    return window.FC || {};
  }

  /* ---- moving between the three screens ---------------------- */

  var nextButtons = doc.querySelectorAll("[data-next]");
  Array.prototype.forEach.call(nextButtons, function (button) {
    button.addEventListener("click", function () {
      if (button.disabled || button.dataset.busy === "1") return;
      button.dataset.busy = "1";

      if (FC().hearts) FC().hearts.burst(button);

      var target = button.getAttribute("data-next");
      window.setTimeout(function () {
        if (FC().flow) FC().flow.show(target);
        button.dataset.busy = "";
      }, 280);
    });
  });

  /* ---- screen two: typewriter and reveal --------------------- */

  var sorryCopy = doc.querySelector("[data-sorry]");
  var typed = doc.querySelector("[data-typed]");
  var copySource = doc.querySelector("[data-sorry] .visually-hidden");
  var sorryNext = doc.querySelector('[data-panel="sorry"] [data-next]');
  var introNext = doc.querySelector('[data-panel="intro"] [data-next]');
  var typeTimer = null;
  var sorryRevealed = false;

  function revealSorry() {
    sorryRevealed = true;
    if (!sorryNext) return;
    sorryNext.disabled = false;
    sorryNext.classList.remove("is-waiting");
    if (FC().hearts) FC().hearts.start(sorryNext);
  }

  function beginTyping() {
    if (!sorryCopy || !typed || !copySource || sorryRevealed) return;
    if (FC().type) {
      FC().type.run(typed, copySource.textContent.trim(), revealSorry);
    } else {
      revealSorry();
    }
  }

  if (sorryCopy) {
    sorryCopy.addEventListener("click", function () {
      if (FC().type) FC().type.finish();
    });
  }

  /* ---- the envelope ----------------------------------------- */

  function openLetter(event) {
    if (event) event.preventDefault();
    if (FC().hearts) FC().hearts.stop();
    if (FC().envelope) FC().envelope.open();
  }

  // Both entry points run the same guarded sequence.
  [envelope, enter].forEach(function (el) {
    if (el) el.addEventListener("click", openLetter);
  });

  doc.addEventListener("fc:opened", function () {
    if (FC().hearts) FC().hearts.stop();
    if (app) {
      app.setAttribute("inert", "");
      app.setAttribute("aria-hidden", "true");
    }
  });

  /* ---- screen changes --------------------------------------- */

  doc.addEventListener("fc:screenchange", function (event) {
    var to = event.detail && event.detail.to;

    if (to === "sorry") {
      if (FC().hearts) FC().hearts.stop();
      window.clearTimeout(typeTimer);
      typeTimer = window.setTimeout(beginTyping, 460);
    }

    if (to === "envelope") {
      if (FC().hearts) FC().hearts.stop();
      window.clearTimeout(typeTimer);
      if (FC().type) FC().type.finish();
    }
  });

  doc.addEventListener("fc:motionchange", function (event) {
    var isReduced = event.detail && event.detail.reduced;

    if (isReduced) {
      if (FC().type && FC().type.isRunning()) FC().type.finish();
      return;
    }

    if (doc.body.getAttribute("data-screen") === "sorry" && sorryRevealed) {
      if (FC().hearts) FC().hearts.start(sorryNext);
    }
  });

  // Screen one begins its hearts once the page has settled.
  window.setTimeout(function () {
    if (FC().hearts) FC().hearts.start(introNext);
  }, 1100);

  /* ---- liquid-glass capability ------------------------------- */

  var supportsGlass = false;
  try {
    supportsGlass =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      (CSS.supports("backdrop-filter", "url(#glass)") ||
        CSS.supports("-webkit-backdrop-filter", "url(#glass)"));
  } catch (error) {
    supportsGlass = false;
  }

  var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  var constrained = Boolean(
    (connection && (connection.saveData || connection.effectiveType === "2g" || connection.effectiveType === "slow-2g")) ||
      (navigator.deviceMemory && navigator.deviceMemory <= 2)
  );

  if (supportsGlass && !constrained) {
    doc.documentElement.classList.add("glass-svg");
  }

  /* ---- highlight sheen --------------------------------------- */

  var glassButtons = doc.querySelectorAll(".glass");
  Array.prototype.forEach.call(glassButtons, function (button) {
    var frame = null;
    var pendingX = 0;

    button.addEventListener("pointermove", function (event) {
      if (event.pointerType !== "mouse") return;
      pendingX = (event.clientX / window.innerWidth - 0.5) * 30;
      if (frame !== null) return;
      frame = window.requestAnimationFrame(function () {
        frame = null;
        button.style.setProperty("--sheen-x", pendingX.toFixed(1) + "%");
      });
    });

    button.addEventListener("pointerleave", function () {
      button.style.removeProperty("--sheen-x");
    });
  });

  /* ---- warm the second gif once the first screen is up ------- */

  window.setTimeout(function () {
    var preload = new Image();
    preload.src = "./assets/gifs/i-love-you.gif";
  }, 2600);
})();
