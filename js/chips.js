/* ==========================================================================
   Thought chips scene (Figma 1933:5156 → 1933:5008)

   1. Chips lie at the bottom of the panel exactly as in Figma.
   2. The cursor sweeps them aside: chips inside its reach get pushed away
      (plus a share of the cursor's own speed), spin a little, nudge the chips
      they run into. They are heavy: they barely lift, and a weak spring
      slowly drags each one back to its place in the pile.
   3. While the scene is pinned, the chips stay at the bottom; scrolling
      fades the header up and the quote in above the pile.
   ========================================================================== */
(function () {
  const scene = document.querySelector("[data-scene]");
  if (!scene) return;
  const stage = scene.querySelector("[data-scene-stage]");
  const layer = scene.querySelector("[data-chips]");
  const header = scene.querySelector("[data-scene-header]");
  const quote = scene.querySelector("[data-scene-quote]");

  // Figma frame 1440 × 834. [text, left, top, width, height, rotation°, opacity]
  // left/top/width/height = bounding box of the rotated chip; paint order as in Figma.
  const FRAME_W = 1440, FRAME_H = 834;
  const DATA = [
    ["reply to Anna", 578.85, 679.14, 139.805, 54.447, 4, 1],
    ["buy milk", 327.02, 479.7, 103.217, 50.224, -3, 0.85],
    ["deadline Fri", 269.32, 575.64, 130.454, 63.785, -8.89, 1],
    ["did I send it?", -14.58, 781.77, 135.489, 49.649, -2, 0.9],
    ["book dentist", -39.84, 602.37, 138.888, 74.851, -13.64, 0.8],
    ["unread (47)", -76.52, 664.96, 131.913, 84.377, 19.82, 1],
    ["call mum", 1405.21, 595.36, 113.612, 74.04, 17.2, 1],
    ["laundry", 463.45, 798.67, 97.564, 53.021, -5, 0.8],
    ["tomorrow's plan", 287.65, 795.05, 159.14, 53.155, 3, 1],
    ["renew passport", 397.96, 565.83, 155.477, 50.347, -2, 0.9],
    ["emails", 441.77, 630.81, 88.93, 50.889, 4, 0.85],
    ["why did I say that", 613.73, 798.23, 171.124, 53.783, -3, 0.8],
    ["meeting at 9", 848.04, 530.82, 135.42, 56.333, 5, 1],
    ["what's for dinner", 708.66, 761.84, 163.747, 56.121, -4, 0.9],
    ["phone at 3%", 150.42, 624.88, 132.69, 53.493, 3.79, 1],
    ["feedback to Tom", 891.39, 738.44, 163.551, 47.039, 0.72, 0.85],
    ["pick up kids at 4", 454.86, 458.13, 165.874, 77.482, -12.08, 0.8],
    ["unsubscribe", 278.08, 536.41, 137.421, 79.954, 16.44, 0.8],
    ["pay the invoice", 281.94, 701.54, 155.183, 62.12, 6.62, 1],
    ["buy batteries", 1062.5, 685.96, 141.08, 55.589, -4.46, 1],
    ["clean the fridge", 988.23, 576.17, 157.16, 57.423, -4.68, 1],
    ["so much to do", 758.12, 513.58, 151.911, 72.091, 11.03, 1],
    ["take vitamins", 1076.71, 638.46, 143.593, 74.492, 12.92, 1],
    ["need more sleep", 368.76, 512.81, 168.913, 79.882, -12.76, 1],
    ["slow down?", 313.97, 639.24, 132.853, 84.359, 19.62, 0.9],
    ["gym again?", 528.08, 511.94, 129.02, 71.448, 13.08, 1],
    ["print tickets", 864.26, 479.88, 129.228, 48.621, -1.63, 1],
    ["wedding RSVP", 763.38, 593.02, 147.594, 58.345, 5.4, 0.9],
    ["order flowers", 83.6, 754.45, 142.964, 77.992, -14.68, 1],
    ["where's my charger", 121.5, 533.62, 182.843, 53.104, 2.58, 1],
    ["sort the photos", 56.36, 609.96, 156.952, 61.19, -6.17, 0.8],
    ["was that rude?", 1390.17, 624.31, 154.662, 83.658, -15.83, 1],
    ["flight check-in", 399.33, 705.31, 148.115, 52.425, 2.94, 0.85],
    ["email from boss", 1040.64, 763.86, 160.539, 59.578, 5.4, 1],
    ["meal plan", 986.39, 627.43, 114.652, 58.029, 6.98, 0.8],
    ["too many tabs", 749.68, 487.31, 150.557, 63.306, 7.35, 0.8],
    ["fix the shelf", 36.37, 722.39, 131.582, 77.227, -15.89, 0.8],
    ["rent due", 199.58, 563.21, 106.634, 59.726, -8.68, 1],
    ["check the weather", 1266.62, 541.89, 181.506, 80.512, -11.97, 0.9],
    ["is she mad at me?", 959.94, 661.98, 177.506, 68.059, 7.8, 1],
    ["sign the contract", 620.14, 557.59, 170.322, 73.112, -10.05, 0.9],
    ["renew licence", 1033.51, 499.2, 143.669, 54.232, 3.79, 1],
    ["insurance renewal", 1374.2, 776.21, 177.621, 80.242, -12.17, 1],
    ["wifi bill", 972.98, 473.98, 98.765, 71.338, 18.85, 0.85],
    ["tidy desk", 769.08, 792.54, 111.012, 55.618, -5.82, 0.9],
    ["plan the trip", 1211.8, 580.42, 136.616, 86.096, -19.83, 1],
    ["water the plants", 483.47, 632.65, 165.172, 90.748, -17.51, 1],
    ["log the hours", 414.12, 766.22, 137.823, 54.356, -4.02, 1],
    ["iron shirts", 1047.02, 796.26, 116.378, 57.403, -6.51, 1],
    ["I should've said no", 964.39, 688.21, 178.384, 76.845, 10.88, 0.9],
    ["text Sam back", 568.64, 744.78, 145.726, 50.872, -2.35, 0.8],
    ["check the oven", 1153.23, 698.87, 158.253, 78.415, -13.16, 0.9],
    ["bins out", 550.5, 795.49, 105.007, 60.522, -9.37, 0.9],
    ["oil change", 97.65, 579.38, 119.142, 60.387, 7.98, 0.9],
    ["post the letter", 487.24, 742.85, 148.558, 58.294, 5.34, 1],
    ["school form", 23.67, 647.75, 133.009, 73.058, -13.44, 1],
    ["walk the dog", 1297.13, 685.69, 139.456, 86.016, -19.26, 0.85],
    ["am I doing enough?", 1171.01, 624.02, 188.254, 79.667, 11.19, 1],
    ["why am I tired", -66.77, 733.25, 149.89, 83.648, -16.45, 1],
    ["save the file", 47.5, 701.2, 128.334, 48.917, 1.78, 0.85],
    ["buy stamps", 620.99, 478.55, 131.696, 65.165, 9.49, 0.8],
    ["forgot her name", 1265.77, 795.2, 160.572, 59.747, -5.46, 0.9],
    ["call landlord", 1192.29, 757.69, 135.01, 73.985, -13.67, 0.85],
    ["budget for May", 1291.74, 648.56, 155.668, 64.825, 7.7, 0.9],
    ["who am I forgetting?", 695.16, 734.98, 189.8, 48.487, 1.06, 0.8],
    ["dentist again", 64.53, 540.32, 136.858, 54.404, 4.07, 1],
    ["lost my keys?", 1384.95, 674.44, 142.268, 65.408, -8.79, 0.85],
    ["what did he mean", 260.36, 741.51, 176.5, 96.162, -18.2, 1],
    ["pack the bag", 1182.47, 672.39, 137, 51.412, 2.74, 1],
    ["ring the plumber", 214.89, 515.65, 161.786, 47.898, -1.03, 0.8],
    ["late again", 110, 801.05, 109.956, 47.368, -1.25, 0.8],
    ["forgot to reply", 1187.36, 519.11, 150.566, 77.901, -13.73, 0.8],
    ["that awkward moment", 1250.55, 726.4, 209.371, 74.423, 8.39, 0.8],
    ["cancel subscription", 177.9, 795.4, 184.942, 49.02, -1.26, 0.85],
    ["book a table", 613.08, 421.45, 135.642, 65.825, -9.49, 0.8],
    ["apologise to Ben", 799.35, 438.6, 164.124, 57.931, -4.66, 0.9],
    ["finish the report", 852.02, 772.2, 162.603, 73.157, -10.62, 0.8],
    ["backup photos", 172.32, 743.73, 156.602, 87.014, -17.05, 1],
    ["did I lock the door?", 710.31, 549.98, 185.446, 69.263, -7.84, 1],
    ["send photos", 1105.04, 579.84, 138.431, 81.286, 16.98, 1],
    ["new password", 690.41, 423.15, 150.341, 75.254, -12.57, 1],
    ["return parcel", 1123.97, 799.17, 136.481, 53.037, -3.47, 0.8],
    ["empty inbox?", 917.19, 568.78, 140.964, 51.491, -2.7, 1],
    ["reply all?", 765.34, 657.62, 106.816, 51.959, 3.89, 1],
    ["tax return", 387.17, 587.37, 119.226, 74.801, 16.58, 1],
    ["dishes", 555.01, 606.56, 93.763, 60.153, 10.54, 1],
    ["fix the sink", 741.56, 699.72, 119.075, 47.901, -1.42, 0.85],
    ["what's the password", 523.44, 563.32, 191.115, 49.969, -1.5, 0.85],
    ["car service", -47.74, 701.11, 127.827, 77.098, 16.43, 1],
    ["what if it rains", 1062.72, 726.17, 146.472, 62.198, 7.1, 0.85],
    ["call the bank", 857.04, 639.9, 134.625, 53.413, -3.69, 0.8],
    ["thank-you note", 883.27, 694.24, 154.411, 50.058, -1.9, 0.9],
    ["ask for a raise", 150.21, 700.16, 147.285, 73.423, -12.04, 0.9],
    ["mum's birthday", 157.68, 671.76, 155.851, 55.937, 4.14, 1],
    ["visa forms", 572.41, 699.62, 123.439, 81.153, -19.71, 1],
    ["pay council tax", 592.48, 504.56, 157.509, 89.652, 18.09, 0.9],
    ["email Mark", 1306.55, 584.05, 125.476, 72.878, -14.37, 0.85],
    ["did I thank her?", 943.47, 510.97, 159.479, 86.947, 16.65, 0.85],
    ["next week's list", 284.88, 620.53, 149.147, 45.489, 0.19, 1],
    ["set alarm", 1389.77, 727.53, 115.65, 75.693, 17.89, 1],
    ["haircut", 1124.24, 550.05, 97.892, 64.344, -13.19, 0.9],
    ["too many tabs", 745.84, 634.03, 152.702, 89.939, -18.93, 0.8],
    ["did I lock the door?", 651.59, 665.99, 185.877, 100.612, 18.68, 1],
    ["tomorrow's list?", 572.12, 668.57, 160.387, 70.642, -9.77, 0.9],
    ["forgot to reply", 529.21, 615.93, 150.732, 80.572, -14.93, 1],
    ["what did he mean", 724.74, 553.21, 176.497, 77.547, -11.27, 1],
  ];

  // ---- physics tuning ----
  // Chips are heavy: a soft push, lots of friction, and a weak spring that
  // slowly pulls each one back to its place in the pile.
  const REACH = 100;       // px at s = 1: how far from the cursor a chip feels it
  const PUSH = 1.5;        // push strength
  const DRAG = 0.06;       // share of cursor velocity handed to the chip
  const LIFT = 0.35;       // vertical share of the push: chips slide sideways, barely rise
  const MAX_RISE = 40;     // px at s = 1: a chip never lifts higher than this off its place
  const MAX_SHIFT = 120;   // px at s = 1: soft limit on how far a chip can be moved away
  const FRICTION = 0.9;    // per frame (60 fps)
  const SPRING = 0.007;    // pull back home
  const SPIN_FRICTION = 0.88;
  const SPIN_SPRING = 0.012;
  const BUMP = 0.2;        // share of velocity passed to a chip that gets bumped

  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  const chips = DATA.map(([text, l, t, w, h, rot, op]) => {
    const el = document.createElement("span");
    el.className = "chip";
    el.textContent = text;
    layer.appendChild(el);
    return {
      el, rot, op,
      fx: l + w / 2, fy: t + h / 2,   // centre in the Figma frame
      hx: 0, hy: 0, w: 0, h: 0,       // home centre on screen + size
      ox: 0, oy: 0, vx: 0, vy: 0,     // displacement from home + velocity
      a: 0, va: 0,                    // extra rotation + spin
      hit: 0,                         // frames left in which this chip can bump others
    };
  });

  let W = 0, H = 0, S = 1;
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight;
    S = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--s")) || 1;
    chips.forEach((c) => {
      c.w = c.el.offsetWidth; c.h = c.el.offsetHeight;
      c.hx = (c.fx / FRAME_W) * W;               // spread across the full width
      c.hy = H - (FRAME_H - c.fy) * S;           // anchored to the bottom edge
    });
    dirty = true;
  }

  // ---- pointer ----
  const mouse = { x: 0, y: 0, vx: 0, vy: 0, inside: false, lastT: 0 };
  if (finePointer && !reduceMotion) {
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (mouse.inside) { mouse.vx = x - mouse.x; mouse.vy = y - mouse.y; }
      mouse.x = x; mouse.y = y; mouse.inside = true; mouse.lastT = performance.now();
      wake();
    });
    stage.addEventListener("pointerleave", () => { mouse.inside = false; mouse.vx = mouse.vy = 0; });
  }

  // ---- scroll progress through the pinned scene ----
  let progress = 0;
  function readProgress() {
    const r = scene.getBoundingClientRect();
    const travel = r.height - innerHeight;
    return travel > 0 ? clamp(-r.top / travel, 0, 1) : 0;
  }

  // ---- simulation ----
  function step() {
    let moving = false;
    const reach = REACH * S;
    const interactive = mouse.inside && progress < 0.08;
    // cursor speed decays if the mouse stops
    if (performance.now() - mouse.lastT > 40) { mouse.vx *= 0.6; mouse.vy *= 0.6; }

    for (const c of chips) {
      if (interactive) {
        const cx = c.hx + c.ox, cy = c.hy + c.oy;
        const dx = cx - mouse.x, dy = cy - mouse.y;
        // distance from the cursor to the chip's box
        const ex = Math.max(0, Math.abs(dx) - c.w / 2), ey = Math.max(0, Math.abs(dy) - c.h / 2);
        const d = Math.hypot(ex, ey);
        if (d < reach) {
          const k = 1 - d / reach;
          const len = Math.hypot(dx, dy) || 1;
          const f = PUSH * k * k;
          c.vx += (dx / len) * f + mouse.vx * DRAG * k;
          c.vy += ((dy / len) * f + mouse.vy * DRAG * k) * LIFT;
          c.va += ((dx * mouse.vy - dy * mouse.vx) / (len * 70)) * k;
          c.hit = 18;
        }
      }
    }

    // chips the cursor just pushed bump the ones they run into (short chain only,
    // so chips sliding back home don't keep jostling the pile)
    for (const a of chips) {
      if (a.hit <= 0) continue;
      a.hit--;
      const sp = Math.abs(a.vx) + Math.abs(a.vy);
      if (sp < 0.6) continue;
      const ax = a.hx + a.ox, ay = a.hy + a.oy;
      for (const b of chips) {
        if (b === a) continue;
        const dx = (b.hx + b.ox) - ax, dy = (b.hy + b.oy) - ay;
        if (Math.abs(dx) < (a.w + b.w) * 0.4 && Math.abs(dy) < (a.h + b.h) * 0.4) {
          // only push b if a is heading towards it
          if (dx * a.vx + dy * a.vy <= 0) continue;
          b.vx += a.vx * BUMP; b.vy += a.vy * BUMP;
          b.va += (Math.sign(dx) || 1) * sp * 0.02;
          b.hit = Math.max(b.hit, a.hit - 8);
          a.vx *= 0.94; a.vy *= 0.94;
        }
      }
    }

    for (const c of chips) {
      // heavy pull back into the pile
      c.vx -= c.ox * SPRING; c.vy -= c.oy * SPRING; c.va -= c.a * SPIN_SPRING;
      c.ox += c.vx; c.oy += c.vy; c.a += c.va;
      c.vx *= FRICTION; c.vy *= FRICTION; c.va *= SPIN_FRICTION;
      // soft limit: past MAX_SHIFT the chip feels a strong pull back
      const dist = Math.hypot(c.ox, c.oy), lim = MAX_SHIFT * S;
      if (dist > lim) {
        const k = (dist - lim) / dist;
        c.ox -= c.ox * k * 0.6; c.oy -= c.oy * k * 0.6;
        c.vx *= 0.7; c.vy *= 0.7;
      }
      // they stay low: no chip rises far above its place
      if (c.oy < -MAX_RISE * S) { c.oy = -MAX_RISE * S; if (c.vy < 0) c.vy = 0; }
      // floor: chips lie on the bottom edge
      const bottom = Math.max(H - c.h * 0.35, c.hy);
      if (c.hy + c.oy > bottom) { c.oy = bottom - c.hy; c.vy *= -0.35; }
      // side walls keep them on the panel
      const left = Math.min(-c.w * 0.3, c.hx), right = Math.max(W + c.w * 0.3, c.hx);
      if (c.hx + c.ox < left) { c.ox = left - c.hx; c.vx *= -0.4; }
      if (c.hx + c.ox > right) { c.ox = right - c.hx; c.vx *= -0.4; }
      if (Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(c.va) > 0.02 ||
          Math.abs(c.ox) + Math.abs(c.oy) + Math.abs(c.a) > 0.3) moving = true;
      else { c.vx = c.vy = c.va = 0; c.ox = c.oy = c.a = 0; }
    }
    return moving;
  }

  function render() {
    // Chips always stay in their pile at the bottom.
    // Scroll: 0.08 → 0.38 header fades up; 0.4 → 0.7 quote fades in above the pile.
    for (const c of chips) {
      const x = c.hx + c.ox, y = c.hy + c.oy, r = c.rot + c.a, o = c.op;
      c.el.style.transform = `translate3d(${x - c.w / 2}px, ${y - c.h / 2}px, 0) rotate(${r}deg)`;
      c.el.style.opacity = o;
    }

    const hk = smooth(0.08, 0.38, progress);
    header.style.opacity = 1 - hk;
    header.style.transform = `translateX(-50%) translateY(${-40 * hk}px)`;

    const qk = smooth(0.4, 0.7, progress);
    quote.style.opacity = qk;
    quote.style.transform = `translate(-50%, calc(-50% + ${(1 - qk) * 28}px))`;
  }

  // ---- loop: runs while the scene is on screen ----
  let running = false, visible = false, dirty = true, simActive = false;
  function frame() {
    if (!visible) { running = false; return; }
    const p = readProgress();
    if (p !== progress) { progress = p; dirty = true; }
    if (simActive) { simActive = step(); dirty = true; }
    if (mouse.inside && progress < 0.08) simActive = true;
    if (dirty) { render(); dirty = false; }
    requestAnimationFrame(frame);
  }
  function start() { if (!running) { running = true; requestAnimationFrame(frame); } }
  function wake() { simActive = true; start(); }

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) start();
  }).observe(scene);

  addEventListener("resize", () => { layout(); render(); });
  layout(); render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); render(); });
})();
