/* ============================================================
   FOR CHERRI — falling hearts
   Small paper hearts drift out of the active NEXT button and
   fall past it. Paused when hidden, disabled with reduced motion.
   ============================================================ */

(function () {
  "use strict";

  var layer = document.getElementById("hearts");
  if (!layer) return;

  var COLORS = ["#c58f9a", "#cf9fa8", "#d8bc91", "#c99b9a"];
  var button = null;
  var timer = null;
  var running = false;

  function reduced() {
    return !!(window.FC && window.FC.motion && window.FC.motion.isReduced());
  }

  function panelIsActive(el) {
    var panel = el && el.closest ? el.closest("[data-panel]") : null;
    return !panel || panel.classList.contains("is-active");
  }

  function spawn(count) {
    if (!button || reduced() || !panelIsActive(button)) return;

    var rect = button.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    for (var i = 0; i < count; i += 1) {
      if (layer.childElementCount > 48) break;

      var heart = document.createElement("span");
      var size = 10 + Math.random() * 13;
      var x = rect.left + rect.width * (0.1 + Math.random() * 0.8);
      var y = rect.bottom - 6 + Math.random() * 4;

      heart.className = "heart";
      heart.style.setProperty("--x", x.toFixed(1) + "px");
      heart.style.setProperty("--y", y.toFixed(1) + "px");
      heart.style.setProperty("--s", size.toFixed(1) + "px");
      heart.style.setProperty("--c", COLORS[i % COLORS.length]);
      heart.style.setProperty("--dx", ((Math.random() - 0.5) * 88).toFixed(1) + "px");
      heart.style.setProperty("--fall", (window.innerHeight - y + 26).toFixed(0) + "px");
      heart.style.setProperty("--rot", ((Math.random() - 0.5) * 96).toFixed(0) + "deg");
      heart.style.setProperty("--o", (0.48 + Math.random() * 0.42).toFixed(2));
      heart.style.setProperty("--dur", (2400 + Math.random() * 2200).toFixed(0) + "ms");
      heart.style.animationDelay = (Math.random() * 360).toFixed(0) + "ms";

      heart.addEventListener("animationend", function () {
        if (heart.parentNode) heart.parentNode.removeChild(heart);
      });

      layer.appendChild(heart);
    }
  }

  function schedule() {
    if (timer !== null) return;
    timer = window.setTimeout(function () {
      timer = null;
      if (!running) return;
      spawn(Math.random() < 0.45 ? 3 : 2);
      schedule();
    }, 300 + Math.random() * 340);
  }

  function stop() {
    running = false;
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
    layer.textContent = "";
  }

  function start(el) {
    if (!el || reduced()) return;
    if (button === el && running) return;
    stop();
    button = el;
    running = true;
    spawn(5);
    schedule();
  }

  function burst(el) {
    if (el) button = el;
    spawn(18);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    } else if (running) {
      schedule();
    }
  });

  document.addEventListener("fc:motionchange", function (event) {
    if (event.detail && event.detail.reduced) stop();
  });

  window.FC = window.FC || {};
  window.FC.hearts = {
    start: start,
    stop: stop,
    burst: burst
  };
})();
