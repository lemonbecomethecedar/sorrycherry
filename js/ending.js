/* ============================================================
   FOR CHERRI — after the letter
   Near the end of the letter a glass pill appears. It brings an
   iPhone-style island down; tapping the island opens his chat,
   full screen. Back from the chat goes to the forgive page: every
   press fills the meter, and a full meter opens a little letter.
   ============================================================ */

(function () {
  "use strict";

  var doc = document;

  var status = doc.getElementById("status");
  var paper = doc.getElementById("letterPaper");
  var cta = doc.getElementById("nextCta");
  var island = doc.getElementById("island");
  var chat = doc.getElementById("islandChat");
  var tap = doc.getElementById("islandTap");
  var chatLog = doc.getElementById("chatLog");
  var chatBack = doc.getElementById("chatBack");

  var forgivePage = doc.getElementById("islandForgive");
  var forgiveBtn = doc.getElementById("forgiveBtn");
  var forgiveBack = doc.getElementById("forgiveBack");
  var forgiveFill = doc.getElementById("forgiveFill");
  var forgiveTrack = doc.getElementById("forgiveTrack");
  var forgiveLabel = doc.getElementById("forgiveLabel");
  var shower = doc.getElementById("forgiveShower");

  var note = doc.getElementById("forgiveNote");
  var noteCard = doc.getElementById("noteCard");
  var noteTyped = doc.querySelector("[data-note-typed]");
  var noteReturn = doc.getElementById("noteReturn");

  var audio = doc.getElementById("voice");
  var voicePlay = doc.getElementById("voicePlay");
  var voiceWave = doc.getElementById("voiceWave");
  var voiceTime = doc.getElementById("voiceTime");
  var voiceCard = doc.getElementById("voiceCard");

  var THRESHOLD = 0.75;
  var STEPS = 5;
  var NOTE_TEXT =
    "thanks for reading my dear, i love you and always will, sorry for the trouble i caused, " +
    "now u can return hope u liked it, am waiting in chat impatiently btw and nervous";
  var LEVELS = [28, 46, 66, 38, 58, 84, 52, 30, 64, 92, 70, 44, 34, 56, 78, 48, 26, 62, 86, 40];

  var phase = "hidden";
  var revealed = false;
  var letterOpen = false;
  var duration = 0;
  var progress = 0;
  var sprayed = false;
  var timers = [];

  /* ---- small helpers ---------------------------------------- */

  function reduced() {
    return doc.documentElement.getAttribute("data-motion") === "reduced";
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

  function focusSoon(el, ms) {
    if (!el) return;
    later(function () {
      try {
        el.focus({ preventScroll: true });
      } catch (error) {
        el.focus();
      }
    }, reduced() ? 40 : ms);
  }

  /* ---- the pill at 75% of the letter ------------------------ */

  function checkThreshold() {
    if (revealed || !letterOpen || !paper) return;

    var max = paper.scrollHeight - paper.clientHeight;
    var value = max > 4 ? paper.scrollTop / max : 1;

    if (value >= THRESHOLD) revealPill();
  }

  function revealPill() {
    if (revealed) return;
    revealed = true;
    if (cta) cta.classList.add("is-visible");
    announce("That is the whole letter. There is a message from Aman waiting.");
  }

  if (paper) {
    paper.addEventListener("scroll", checkThreshold, { passive: true });
  }

  window.addEventListener("resize", checkThreshold);

  doc.addEventListener("fc:opened", function () {
    letterOpen = true;
    later(checkThreshold, reduced() ? 200 : 1400);
  });

  if (cta) cta.addEventListener("click", openIsland);

  /* ---- the island ------------------------------------------- */

  function openIsland() {
    if (phase !== "hidden") return;

    clearTimers();
    phase = "compact";
    if (cta) cta.classList.remove("is-visible");

    if (island) {
      island.removeAttribute("inert");
      island.removeAttribute("aria-hidden");
      island.setAttribute("data-phase", "compact");
    }

    announce("A message is coming down from the top.");

    later(function () {
      if (phase !== "compact") return;
      phase = "note";
      island.setAttribute("data-phase", "note");
      announce("Aman sent you a voice memo. Tap it to open.");
      focusSoon(tap, 560);
    }, reduced() ? 120 : 430);
  }

  function openChat() {
    if (phase !== "note") return;

    clearTimers();
    phase = "chat";
    island.setAttribute("data-phase", "chat");

    if (chat) {
      chat.removeAttribute("inert");
      chat.removeAttribute("aria-hidden");
    }

    if (audio) {
      if (audio.readyState === 0) audio.load();
      if (isFinite(audio.duration) && audio.duration > 0) duration = audio.duration;
      updateTime();
    }

    if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;

    announce("Aman's messages are open. His last message is a voice memo.");

    focusSoon(chatBack, 240);
  }

  function openForgive() {
    if (phase !== "chat") return;

    clearTimers();
    pauseVoice(true);
    phase = "forgive";
    island.setAttribute("data-phase", "forgive");

    if (chat) {
      chat.setAttribute("aria-hidden", "true");
      chat.setAttribute("inert", "");
    }

    if (forgivePage) {
      forgivePage.removeAttribute("inert");
      forgivePage.removeAttribute("aria-hidden");
    }

    if (progress < 1) {
      announce("Will you forgive him? Press the button.");
    } else {
      announce("The meter is full. There is a letter here.");
    }

    focusSoon(forgiveBtn, 260);
  }

  function closeIsland(restoreFocus) {
    if (phase === "hidden") return;

    clearTimers();
    pauseVoice(true);
    if (window.FC && window.FC.type) window.FC.type.finish();

    phase = "hidden";

    if (note) {
      note.classList.remove("is-open", "is-typed");
      note.setAttribute("aria-hidden", "true");
      note.setAttribute("inert", "");
    }

    if (chat) {
      chat.setAttribute("aria-hidden", "true");
      chat.setAttribute("inert", "");
    }

    if (forgivePage) {
      forgivePage.setAttribute("aria-hidden", "true");
      forgivePage.setAttribute("inert", "");
    }

    if (island) {
      island.setAttribute("data-phase", "hidden");
      island.setAttribute("aria-hidden", "true");
      island.setAttribute("inert", "");
    }

    if (revealed && cta) cta.classList.add("is-visible");

    announce("Back to the letter.");

    if (restoreFocus !== false && cta) {
      later(function () {
        try {
          cta.focus({ preventScroll: true });
        } catch (error) {
          cta.focus();
        }
      }, reduced() ? 40 : 120);
    }
  }

  if (tap) tap.addEventListener("click", openChat);
  if (chatBack) chatBack.addEventListener("click", openForgive);
  if (forgiveBack) forgiveBack.addEventListener("click", function () { closeIsland(true); });
  if (noteReturn) noteReturn.addEventListener("click", function () { closeIsland(true); });

  doc.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" && event.key !== "Esc") return;
    if (phase === "hidden") return;
    event.preventDefault();
    closeIsland(true);
  });

  /* ---- forgiving, one press at a time ----------------------- */

  function renderProgress() {
    var percent = Math.round(progress * 100);

    if (forgiveFill) forgiveFill.style.transform = "scaleX(" + progress + ")";
    if (forgiveTrack) forgiveTrack.setAttribute("aria-valuenow", String(percent));
    if (forgiveLabel) {
      forgiveLabel.textContent = progress >= 1
        ? percent + "% forgiven · thank you"
        : percent + "% forgiven";
    }
  }

  function pressForgive() {
    if (progress >= 1) return;

    progress = Math.min(1, progress + 1 / STEPS);
    renderProgress();

    if (forgiveBtn) {
      forgiveBtn.dataset.press = "true";
      later(function () {
        if (forgiveBtn) forgiveBtn.dataset.press = "false";
      }, 480);
    }

    if (progress >= 1) {
      completeForgive();
    } else {
      announce(Math.round(progress * 100) + " percent forgiven.");
    }
  }

  function completeForgive() {
    if (forgiveBtn) {
      forgiveBtn.disabled = true;
      forgiveBtn.setAttribute("aria-label", "You forgave him");
    }

    spray();
    announce("Thank you, cherri. A little letter is opening.");
    later(openNote, reduced() ? 240 : 900);
  }

  function spray() {
    if (!shower || sprayed) return;

    sprayed = true;
    shower.textContent = "";

    if (reduced()) return;

    var host = forgivePage ? forgivePage.getBoundingClientRect() : null;
    var origin = (forgiveBtn || shower).getBoundingClientRect();

    var originX = origin.left - (host ? host.left : 0) + origin.width / 2;
    var originY = origin.top - (host ? host.top : 0) + origin.height / 2;

    var heartColors = ["#c58f9a", "#cf9fa8", "#d8bc91", "#c99b9a", "#e6cdbf"];
    var fireColors = ["#f8eedb", "#e6cdbf", "#d8bc91", "#c58f9a"];
    var narrow = window.innerWidth < 640;
    var total = narrow ? 76 : 108;
    var fragment = doc.createDocumentFragment();

    for (var i = 0; i < total; i += 1) {
      var fire = i % 6 === 0;
      var spark = doc.createElement("span");
      spark.className = "spark " + (fire ? "spark--fire" : "spark--heart");

      var angle = Math.random() * Math.PI * 2;
      var reach = 80 + Math.random() * (narrow ? 200 : 300);
      var size = fire ? 5 + Math.random() * 9 : 10 + Math.random() * 18;
      var tx = Math.cos(angle) * reach;
      var ty = fire
        ? -(70 + Math.random() * 230)
        : Math.sin(angle) * reach * 0.5 + 140 + Math.random() * 180;

      spark.style.setProperty("--x", originX.toFixed(1) + "px");
      spark.style.setProperty("--y", originY.toFixed(1) + "px");
      spark.style.setProperty("--s", size.toFixed(1) + "px");
      spark.style.setProperty("--c", fire ? fireColors[i % fireColors.length] : heartColors[i % heartColors.length]);
      spark.style.setProperty("--tx", tx.toFixed(1) + "px");
      spark.style.setProperty("--ty", ty.toFixed(1) + "px");
      spark.style.setProperty("--lift", (26 + Math.random() * 54).toFixed(0) + "px");
      spark.style.setProperty("--rot", ((Math.random() - 0.5) * 320).toFixed(0) + "deg");
      spark.style.setProperty("--o", (0.6 + Math.random() * 0.4).toFixed(2));
      spark.style.setProperty("--dur", (fire ? 900 + Math.random() * 700 : 1800 + Math.random() * 1100).toFixed(0) + "ms");
      spark.style.setProperty("--delay", (Math.random() * 200).toFixed(0) + "ms");

      spark.addEventListener("animationend", function (event) {
        var el = event.currentTarget;
        if (el && el.parentNode) el.parentNode.removeChild(el);
      });

      fragment.appendChild(spark);
    }

    shower.appendChild(fragment);
  }

  function openNote() {
    if (!note) return;

    note.removeAttribute("inert");
    note.removeAttribute("aria-hidden");
    note.classList.remove("is-done");
    note.classList.add("is-open");

    focusSoon(noteCard, 120);
    later(startNoteTyping, reduced() ? 80 : 1150);
  }

  function startNoteTyping() {
    if (!note || !noteTyped) return;

    note.classList.remove("is-done", "is-typed");

    if (!window.FC || !window.FC.type) {
      noteTyped.textContent = NOTE_TEXT;
      finishNote();
      return;
    }

    window.FC.type.run(noteTyped, NOTE_TEXT, finishNote);
  }

  function finishNote() {
    if (!note) return;

    note.classList.add("is-done", "is-typed");

    if (noteReturn) {
      noteReturn.disabled = false;
      noteReturn.removeAttribute("aria-hidden");
    }

    announce("The letter is finished. You can return now.");
  }

  if (forgiveBtn) forgiveBtn.addEventListener("click", pressForgive);
  renderProgress();

  /* ---- the voice memo --------------------------------------- */

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    var whole = Math.floor(seconds);
    var mins = Math.floor(whole / 60);
    var secs = whole % 60;
    return mins + ":" + (secs < 10 ? "0" : "") + secs;
  }

  function buildWave() {
    if (!voiceWave) return;
    var fragment = doc.createDocumentFragment();

    for (var i = 0; i < LEVELS.length; i += 1) {
      var bar = doc.createElement("i");
      bar.style.setProperty("--h", LEVELS[i] + "%");
      bar.style.setProperty("--i", i);
      fragment.appendChild(bar);
    }

    voiceWave.appendChild(fragment);
  }

  function markBars(fraction) {
    if (!voiceWave) return;
    var bars = voiceWave.children;
    var lit = Math.round(Math.max(0, Math.min(1, fraction)) * bars.length);

    for (var i = 0; i < bars.length; i += 1) {
      bars[i].classList.toggle("is-lit", i < lit);
    }
  }

  function updateTime() {
    if (!audio || !voiceTime) return;

    var total = duration || audio.duration;
    if (!isFinite(total) || total <= 0) {
      voiceTime.textContent = "0:00";
      return;
    }

    var shown = audio.currentTime > 0.15 ? audio.currentTime : total;
    voiceTime.textContent = formatTime(shown);
  }

  function toggleVoice() {
    if (!audio) return;

    if (audio.paused) {
      var started = audio.play();
      if (started && typeof started.catch === "function") {
        started.catch(function () {
          updateTime();
        });
      }
    } else {
      audio.pause();
    }
  }

  function pauseVoice(reset) {
    if (!audio) return;

    if (!audio.paused) audio.pause();

    if (reset) {
      try {
        audio.currentTime = 0;
      } catch (error) {
        /* metadata may not be there yet */
      }
      markBars(0);
      updateTime();
    }
  }

  if (audio) {
    function syncDuration() {
      if (isFinite(audio.duration) && audio.duration > 0) duration = audio.duration;
      updateTime();
    }

    audio.addEventListener("loadedmetadata", syncDuration);
    audio.addEventListener("durationchange", syncDuration);

    audio.addEventListener("play", function () {
      if (voiceCard) voiceCard.dataset.playing = "true";
      if (voicePlay) voicePlay.setAttribute("aria-label", "Pause Aman's voice memo");
    });

    audio.addEventListener("pause", function () {
      if (voiceCard) voiceCard.dataset.playing = "false";
      if (voicePlay) voicePlay.setAttribute("aria-label", "Play Aman's voice memo");
      updateTime();
    });

    audio.addEventListener("timeupdate", function () {
      var total = duration || audio.duration;
      if (isFinite(total) && total > 0) {
        markBars(audio.currentTime / total);
      }
      updateTime();
    });

    audio.addEventListener("ended", function () {
      try {
        audio.currentTime = 0;
      } catch (error) {
        /* ignore */
      }
      markBars(0);
      updateTime();
      if (voiceCard) voiceCard.dataset.playing = "false";
    });

    audio.addEventListener("error", function () {
      if (voicePlay) {
        voicePlay.disabled = true;
        voicePlay.setAttribute("aria-label", "The voice memo could not be loaded");
      }
      if (voiceTime) voiceTime.textContent = "—";
      if (voiceCard) voiceCard.classList.add("is-unavailable");
    });
  }

  if (voicePlay) voicePlay.addEventListener("click", toggleVoice);

  doc.addEventListener("visibilitychange", function () {
    if (doc.hidden) pauseVoice(false);
  });

  /* ---- start ------------------------------------------------ */

  buildWave();

  if (audio) {
    if (isFinite(audio.duration) && audio.duration > 0) duration = audio.duration;
    updateTime();
  }

  window.FC = window.FC || {};
  window.FC.ending = {
    open: openIsland,
    chat: openChat,
    forgive: openForgive,
    close: closeIsland,
    isRevealed: function () {
      return revealed;
    }
  };
})();
