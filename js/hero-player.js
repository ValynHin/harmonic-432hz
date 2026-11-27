/* Hero audio player (Figma 1982:15411): 1-minute preview of The Three-Minute Reset.
   Play / pause, the played part of the waveform fills in, the playhead moves,
   click or arrow keys on the waveform to seek. Only one sound plays on the page:
   the player and the sound cards tell each other via the "sound:play" event. */
(function () {
  const root = document.querySelector("[data-hero-player]");
  if (!root) return;

  // Bar heights from Figma (px at the 1.264 component scale), left to right; step 3.16px
  const BARS = [
    7.111, 7.111, 7.901, 8.692, 9.482, 11.062, 13.432, 15.013, 17.383, 18.963, 20.544, 21.334, 22.124, 22.124, 22.124,
    22.914, 23.704, 25.285, 26.865, 29.235, 30.815, 32.396, 33.976, 34.766, 36.346, 37.137, 37.927, 37.927, 34.766,
    29.235, 20.544, 12.642, 8.692, 7.901, 7.901, 8.692, 10.272, 11.852, 14.223, 15.803, 18.173, 19.754, 21.334,
    22.124, 22.124, 22.124, 22.124, 22.914, 24.494, 26.075, 27.655, 30.025, 31.606, 33.186, 34.766, 35.556, 36.346,
    37.137, 37.927, 36.346, 32.396, 25.285, 16.593, 10.272, 7.901, 7.901, 8.692, 9.482, 11.062, 13.432, 15.013,
    17.383, 18.963, 20.544, 21.334, 22.124, 22.124, 22.124, 22.914, 23.704, 25.285, 26.865, 29.235, 30.815, 32.396,
    33.976, 34.766, 36.346, 37.137, 37.927, 37.927, 34.766, 29.235, 21.334, 12.642, 8.692, 7.901, 7.901, 8.692,
    10.272, 11.852, 14.223, 15.803, 18.173, 19.754, 21.334, 22.124, 22.124, 22.124, 22.124, 22.914, 24.494, 26.075,
    27.655, 30.025, 31.606, 33.186, 34.766, 35.556, 36.346, 37.137, 37.927, 36.346, 32.396, 24.494, 15.013, 9.482,
    7.901, 7.901, 7.901, 7.901, 8.692, 8.692, 8.692, 7.901,
  ];
  const STEP = 3.16, WAVE_W = 425.096;

  const btn = root.querySelector("[data-hero-play]");
  const wave = root.querySelector("[data-hero-wave]");
  const now = root.querySelector("[data-time-now]");
  const total = root.querySelector("[data-time-total]");

  [root.querySelector("[data-bars]"), root.querySelector("[data-bars-done]")].forEach((layer) => {
    BARS.forEach((h, i) => {
      const b = document.createElement("span");
      b.style.left = (i * STEP / WAVE_W) * 100 + "%";
      b.style.height = `calc(${h}px * var(--s))`;
      layer.appendChild(b);
    });
  });

  const audio = new Audio();
  audio.preload = "metadata";
  audio.src = root.dataset.src;

  const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  function paint() {
    const d = audio.duration || 60;
    const p = Math.min(1, audio.currentTime / d);
    root.style.setProperty("--p", p * 100 + "%");
    now.textContent = fmt(audio.currentTime);
    wave.setAttribute("aria-valuenow", Math.round(audio.currentTime));
  }
  let raf = 0;
  function loop() { paint(); if (!audio.paused) raf = requestAnimationFrame(loop); }

  function setPlaying(on) {
    root.classList.toggle("is-playing", on);
    btn.setAttribute("aria-label", (on ? "Pause" : "Play") + " preview of The Three-Minute Reset");
  }

  audio.addEventListener("loadedmetadata", () => {
    total.textContent = fmt(audio.duration);
    wave.setAttribute("aria-valuemax", Math.round(audio.duration));
  });
  audio.addEventListener("play", () => { setPlaying(true); cancelAnimationFrame(raf); loop(); });
  audio.addEventListener("pause", () => { setPlaying(false); paint(); });
  audio.addEventListener("ended", () => { audio.currentTime = 0; paint(); });
  audio.addEventListener("timeupdate", paint); // keeps time right if frames are throttled
  audio.addEventListener("seeked", paint);

  btn.addEventListener("click", () => {
    if (audio.paused) {
      dispatchEvent(new CustomEvent("sound:play", { detail: audio }));
      audio.play().catch(() => {});
    } else audio.pause();
  });

  // another sound started somewhere on the page
  addEventListener("sound:play", (e) => { if (e.detail !== audio && !audio.paused) audio.pause(); });

  function seekTo(t) {
    const d = audio.duration || 60;
    audio.currentTime = Math.max(0, Math.min(d - 0.05, t));
    paint();
  }
  wave.addEventListener("click", (e) => {
    const r = wave.getBoundingClientRect();
    seekTo(((e.clientX - r.left) / r.width) * (audio.duration || 60));
  });
  wave.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { seekTo(audio.currentTime + 5); e.preventDefault(); }
    if (e.key === "ArrowLeft") { seekTo(audio.currentTime - 5); e.preventDefault(); }
  });
})();
