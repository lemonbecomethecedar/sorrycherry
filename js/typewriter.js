/* ============================================================
   FOR CHERRI — typewriter
   Types the apology a letter at a time, with a breath at the
   punctuation. Reduced motion gets the finished text at once.
   ============================================================ */

(function () {
  "use strict";

  var timer = null;
  var running = false;
  var completeActive = null;

  function reduced() {
    return !!(window.FC && window.FC.motion && window.FC.motion.isReduced());
  }

  function clearTimer() {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  }

  function run(el, text, done) {
    if (!el) return;

    clearTimer();
    running = false;
    completeActive = null;

    var host = el.closest(".sorry__copy") || el.parentNode;
    var index = 0;
    var finished = false;

    el.textContent = "";
    if (host) {
      host.classList.add("is-typing");
      host.classList.remove("is-done");
    }

    function complete() {
      if (finished) return;
      finished = true;
      running = false;
      clearTimer();
      el.textContent = text;
      if (host) {
        host.classList.remove("is-typing");
        host.classList.add("is-done");
      }
      completeActive = null;
      if (typeof done === "function") done();
    }

    completeActive = complete;
    running = true;

    if (reduced() || !text) {
      complete();
      return;
    }

    function tick() {
      if (finished) return;
      index += 1;
      el.textContent = text.slice(0, index);

      if (index >= text.length) {
        complete();
        return;
      }

      var ch = text.charAt(index - 1);
      var wait = 24;
      if (ch === ",") wait = 190;
      else if (ch === "." || ch === "!" || ch === "?") wait = 280;

      timer = window.setTimeout(tick, wait);
    }

    tick();
  }

  function finish() {
    if (completeActive) completeActive();
  }

  window.FC = window.FC || {};
  window.FC.type = {
    run: run,
    finish: finish,
    isRunning: function () {
      return running;
    }
  };
})();
