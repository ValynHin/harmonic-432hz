/* Sound cards: one sample plays at a time (also across the hero player, via the
   "sound:play" event); Play ↔ Pause icon, progress bar. */
(function () {
  const cards = [...document.querySelectorAll(".sound-card[data-sound]")];
  let current = null; // { card, audio }

  function fadeTo(audio, target, ms, done) {
    const from = audio.volume, t0 = performance.now();
    (function step(now) {
      const k = Math.min(1, (now - t0) / ms);
      audio.volume = from + (target - from) * k;
      if (k < 1) requestAnimationFrame(step); else if (done) done();
    })(t0);
  }

  function stop(entry) {
    if (!entry) return;
    entry.card.classList.remove("is-playing");
    entry.btn.setAttribute("aria-label", entry.btn.getAttribute("aria-label").replace("Pause", "Play"));
    fadeTo(entry.audio, 0, 400, () => entry.audio.pause());
  }

  // the hero player started: stop the card that is playing
  addEventListener("sound:play", (e) => {
    if (current && e.detail !== current.audio && !current.audio.paused) { stop(current); current = null; }
  });

  cards.forEach((card) => {
    const btn = card.querySelector("[data-play]");
    const bar = card.querySelector("[data-progress]");
    const audio = new Audio();
    audio.preload = "none";
    audio.src = card.dataset.sound;
    const entry = { card, btn, audio };

    audio.addEventListener("timeupdate", () => {
      if (audio.duration) bar.style.width = (audio.currentTime / audio.duration) * 100 + "%";
    });
    audio.addEventListener("ended", () => {
      card.classList.remove("is-playing", "has-progress");
      bar.style.width = "0";
      btn.setAttribute("aria-label", btn.getAttribute("aria-label").replace("Pause", "Play"));
      if (current === entry) current = null;
    });

    btn.addEventListener("click", () => {
      if (current === entry && !audio.paused) { stop(entry); current = null; return; }
      if (current) stop(current);
      dispatchEvent(new CustomEvent("sound:play", { detail: audio })); // pauses the hero player
      current = entry;
      card.classList.add("is-playing", "has-progress");
      btn.setAttribute("aria-label", btn.getAttribute("aria-label").replace("Play", "Pause"));
      audio.volume = 0;
      audio.play().then(() => fadeTo(audio, 1, 1200)).catch(() => {});
    });
  });
})();
