/* Hero parallax: the lake photo drifts down slower than the page scrolls,
   so it seems further away than the text. Light: 30% of the scroll. */
(function () {
  const photo = document.querySelector("[data-parallax]");
  if (!photo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = photo.closest(".hero");
  const SPEED = 0.3;

  let ticking = false;
  function update() {
    ticking = false;
    const y = Math.min(Math.max(-hero.getBoundingClientRect().top, 0), hero.offsetHeight);
    photo.style.transform = `translate3d(0, ${y * SPEED}px, 0)`;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();
