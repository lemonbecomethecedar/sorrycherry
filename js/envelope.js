/* ============================================================
   FOR CHERRI — envelope opening
   One guarded sequence, shared by the envelope and the button.
   The letter sheet is clipped to the little ivory sheet inside
   the envelope, then the clip grows until it fills the screen.
   Timing mirrors the CSS transitions in envelope.css / letter.css.
   ============================================================ */

(function () {
  "use strict";

  var body = document.body;
  var status = document.getElementById("status");
  var letter = document.getElementById("letter");
  var paper = document.getElementById("letterPaper");
  var source = document.querySelector(".env__letter");
  var opened = false;
  var settled = false;
  var timers = [];

  function reduced() {
    return document.documentElement.getAttribute("data-motion") === "reduced";
  }

  function announce(message) {
    if (!status) return;
    status.textContent = "";
    window.setTimeout(function () {
      status.textContent = message;
    }, 40);
  }

  function later(fn, ms) {
    timers.push(window.setTimeout(fn, ms));
  }

  function clearTimers() {
    while (timers.length) window.clearTimeout(timers.pop());
  }

  function setClip(value) {
    if (!letter) return;
    letter.style.clipPath = value;
    letter.style.webkitClipPath = value;
  }

  /* Clip rectangle matching the little sheet inside the envelope. */
  function slotClip() {
    if (!source) return "inset(42% 38% 42% 38% round 3px)";

    var rect = source.getBoundingClientRect();
    var vw = document.documentElement.clientWidth || window.innerWidth;
    var vh = document.documentElement.clientHeight || window.innerHeight;

    var top = Math.max(0, Math.round(rect.top));
    var left = Math.max(0, Math.round(rect.left));
    var right = Math.max(0, Math.round(vw - rect.right));
    var bottom = Math.max(0, Math.round(vh - rect.bottom));

    return "inset(" + top + "px " + right + "px " + bottom + "px " + left + "px round 3px)";
  }

  /* Park the full-size sheet over the little sheet in the envelope. */
  function arm() {
    if (!letter) return;
    setClip(slotClip());
    letter.classList.add("is-arming");
    letter.removeAttribute("inert");
    letter.removeAttribute("aria-hidden");
    if (paper) paper.scrollTop = 0;
  }

  /* The sheet leaves the envelope: the clip window opens out from
     wherever the little sheet has risen to. */
  function reveal() {
    if (!letter) return;
    body.setAttribute("data-state", "open");

    letter.style.transition = "none";
    setClip(slotClip());
    void letter.offsetHeight;
    letter.style.transition = "";

    setClip("inset(0px 0px 0px 0px round 0px)");
  }

  function settle() {
    if (settled) return;
    settled = true;
    clearTimers();
    body.setAttribute("data-state", "open");
    setClip("inset(0px 0px 0px 0px round 0px)");

    document.dispatchEvent(new CustomEvent("fc:opened"));

    if (letter) letter.style.willChange = "auto";

    var focusTarget = paper || letter;
    if (focusTarget) {
      try {
        focusTarget.focus({ preventScroll: true });
      } catch (error) {
        focusTarget.focus();
      }
    }
  }

  function open() {
    if (opened) return;
    opened = true;

    arm();
    body.setAttribute("data-state", "opening");
    announce("The letter is opening.");

    var quick = reduced();

    later(reveal, quick ? 240 : 1560);
    later(settle, quick ? 640 : 2900);
  }

  document.addEventListener("fc:opened", function () {
    announce("The letter is open.");
  });

  // Timers are throttled while the page is hidden: settle on return.
  document.addEventListener("visibilitychange", function () {
    if (!opened || settled) return;
    if (!document.hidden) return;
    reveal();
    settle();
  });

  window.FC = window.FC || {};
  window.FC.envelope = {
    open: open,
    isOpen: function () {
      return opened;
    }
  };
})();
