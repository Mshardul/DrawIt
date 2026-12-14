const driftStroke = (inner, box) =>
  `<svg viewBox="${box}" fill="none" stroke="currentColor" stroke-width="2">${inner}</svg>`;
const driftKinds = [
  { a: 80 / 42, svg: driftStroke('<rect x="2" y="2" width="76" height="38" rx="4"/>', "0 0 80 42") },
  { a: 1, svg: driftStroke('<circle cx="28" cy="28" r="24"/>', "0 0 56 56") },
  { a: 1, svg: driftStroke('<polygon points="32,4 60,32 32,60 4,32"/>', "0 0 64 64") },
  { a: 86 / 40, svg: driftStroke('<ellipse cx="43" cy="20" rx="40" ry="16"/>', "0 0 86 40") },
  { a: 1, svg: driftStroke('<polygon points="24,4 44,40 4,40"/>', "0 0 48 48") },
  { a: 1, svg: driftStroke('<path d="M8 40h20a8 8 0 008-8V12"/><polygon points="36,12 28,24 44,24" fill="currentColor" stroke="none"/>', "0 0 52 52") },
  { a: 58 / 34, svg: driftStroke('<rect x="2" y="2" width="54" height="30" rx="10"/>', "0 0 58 34") },
  { a: 1, svg: driftStroke('<circle cx="10" cy="12" r="5" fill="currentColor" stroke="none"/><circle cx="34" cy="12" r="5" fill="currentColor" stroke="none"/><circle cx="22" cy="34" r="5" fill="currentColor" stroke="none"/><path d="M14 16L20 30M30 16L24 30M15 12h14"/>', "0 0 44 44") }
];
const driftRand = (a, b) => a + Math.random() * (b - a);
const driftClamp = (n, a, b) => Math.max(a, Math.min(b, n));
const driftAng = (from, to) => {
  let d = to - from;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
};
const driftPace = { speed: [26, 58], spin: [-48, 48], spinEvery: [1.6, 3.4], turn: 2.4 };
const driftScale = (W, H) => Math.sqrt((W * H) / (1100 * 560));
const driftWant = (host, W, H) => Math.max(8, Math.round(+host.dataset.base * driftScale(W, H)));
const driftSize = (kind, W, H) => {
  const k = driftClamp(driftScale(W, H), 0.72, 1.7);
  const w = driftRand(30, 124) * k;
  return { w, h: w / kind.a };
};
const driftOverlaps = (s, W, H) =>
  s.x + s.w / 2 > 0 && s.x - s.w / 2 < W && s.y + s.h / 2 > 0 && s.y - s.h / 2 < H;
const driftOutside = (s, W, H) =>
  s.x + s.w / 2 < 0 || s.x - s.w / 2 > W || s.y + s.h / 2 < 0 || s.y - s.h / 2 > H;
const driftInside = (W, H) => ({
  x: driftRand(W * 0.08, W * 0.92),
  y: driftRand(H * 0.08, H * 0.92)
});
const driftAcross = (s, W, H) => {
  const min = Math.min(W, H) * 0.38;
  for (let i = 0; i < 10; i++) {
    const d = driftInside(W, H);
    if (Math.hypot(d.x - s.x, d.y - s.y) >= min) return d;
  }
  return driftInside(W, H);
};
const driftExit = (W, H) => {
  const side = (Math.random() * 4) | 0;
  if (side === 0) return { x: driftRand(W * 0.1, W * 0.9), y: -80 };
  if (side === 1) return { x: driftRand(W * 0.1, W * 0.9), y: H + 80 };
  if (side === 2) return { x: -80, y: driftRand(H * 0.1, H * 0.9) };
  return { x: W + 80, y: driftRand(H * 0.1, H * 0.9) };
};
const driftPaint = (s) => {
  s.el.style.width = s.w + "px";
  s.el.style.height = s.h + "px";
  s.el.style.transform = `translate(${s.x - s.w / 2}px, ${s.y - s.h / 2}px)`;
  s.el.firstChild.style.transform = `rotate(${s.rot}deg)`;
};
const driftPark = (s) => {
  s.wait = 1;
  s.comingIn = false;
  s.goingOut = false;
  s.x = -800;
  s.y = -800;
  driftPaint(s);
};
const driftEnter = (s, W, H) => {
  const side = (Math.random() * 4) | 0;
  if (side === 0) {
    s.x = driftRand(W * 0.12, W * 0.88);
    s.y = -s.h / 2 - 2;
  }
  if (side === 1) {
    s.x = driftRand(W * 0.12, W * 0.88);
    s.y = H + s.h / 2 + 2;
  }
  if (side === 2) {
    s.x = -s.w / 2 - 2;
    s.y = driftRand(H * 0.12, H * 0.88);
  }
  if (side === 3) {
    s.x = W + s.w / 2 + 2;
    s.y = driftRand(H * 0.12, H * 0.88);
  }
  const d = driftAcross(s, W, H);
  s.destX = d.x;
  s.destY = d.y;
  s.angle = Math.atan2(d.y - s.y, d.x - s.x);
  s.wait = 0;
  s.comingIn = true;
  s.goingOut = false;
  s.stay = driftRand(12, 20);
  s.side = side;
};
const driftField = (base = 15) =>
  `<div class="art drift live" data-base="${base}">${Array.from({ length: 40 }, (_, i) => {
    const kind = driftKinds[i % driftKinds.length];
    return `<span class="sym"><i>${kind.svg}</i></span>`;
  }).join("")}</div>`;
const driftBoot = (host) => {
  const W = host.clientWidth;
  const H = host.clientHeight;
  const want = driftWant(host, W, H);
  const symbols = [...host.querySelectorAll(".sym")].map((el, i) => {
    const kind = driftKinds[i % driftKinds.length];
    const size = driftSize(kind, W, H);
    const s = {
      el, kind, w: size.w, h: size.h,
      x: driftRand(W * 0.12, W * 0.88),
      y: driftRand(H * 0.12, H * 0.88),
      angle: driftRand(0, Math.PI * 2),
      speed: driftRand(driftPace.speed[0], driftPace.speed[1]),
      speedTo: driftRand(driftPace.speed[0], driftPace.speed[1]),
      rot: driftRand(0, 360),
      spin: driftRand(driftPace.spin[0], driftPace.spin[1]),
      spinTo: driftRand(driftPace.spin[0], driftPace.spin[1]),
      spinAt: driftRand(0.4, driftPace.spinEvery[1]),
      destX: 0, destY: 0, wait: 0,
      comingIn: false, goingOut: false,
      stay: driftRand(10, 18), side: -1
    };
    const d = driftAcross(s, W, H);
    s.destX = d.x;
    s.destY = d.y;
    if (i >= want) driftPark(s);
    else driftPaint(s);
    return s;
  });
  host._drift = { want, symbols };
};
const driftStep = (host, dt) => {
  const state = host._drift;
  if (!state) return;
  const { symbols } = state;
  const W = host.clientWidth;
  const H = host.clientHeight;
  const want = driftWant(host, W, H);
  state.want = want;
  symbols.forEach((s) => {
    if (s.wait > 0) return;
    s.spinAt -= dt;
    if (s.spinAt <= 0) {
      s.spinTo = driftRand(driftPace.spin[0], driftPace.spin[1]);
      if (Math.random() < 0.28) s.spinTo = -s.spinTo;
      s.spinAt = driftRand(driftPace.spinEvery[0], driftPace.spinEvery[1]);
      s.speedTo = driftRand(driftPace.speed[0], driftPace.speed[1]);
    }
    if (!s.comingIn && !s.goingOut) {
      s.stay -= dt;
      if (s.stay <= 0) {
        const out = driftExit(W, H);
        s.destX = out.x;
        s.destY = out.y;
        s.speedTo = driftPace.speed[1] * 1.35;
        s.goingOut = true;
      }
    }
    s.spin += (s.spinTo - s.spin) * Math.min(1, dt * 1.4);
    s.speed += (s.speedTo - s.speed) * Math.min(1, dt * 0.8);
    s.rot += s.spin * dt;
    const dx = s.destX - s.x;
    const dy = s.destY - s.y;
    s.angle += driftClamp(driftAng(s.angle, Math.atan2(dy, dx)), -driftPace.turn * dt, driftPace.turn * dt);
    if (!s.comingIn && !s.goingOut) s.angle += (Math.random() - 0.5) * 0.55 * dt;
    s.x += Math.cos(s.angle) * s.speed * dt;
    s.y += Math.sin(s.angle) * s.speed * dt;
    if (s.comingIn && s.x > s.w * 0.2 && s.x < W - s.w * 0.2 && s.y > s.h * 0.2 && s.y < H - s.h * 0.2)
      s.comingIn = false;
    if (Math.hypot(dx, dy) < 36 && !s.goingOut) {
      const d = driftAcross(s, W, H);
      s.destX = d.x;
      s.destY = d.y;
    }
    driftPaint(s);
  });
  const visible = () => symbols.filter((o) => o.wait <= 0 && driftOverlaps(o, W, H)).length;
  symbols.forEach((s) => {
    if (s.wait <= 0 && !s.comingIn && driftOutside(s, W, H)) driftPark(s);
  });
  if (visible() > want) {
    symbols
      .filter((o) => o.wait <= 0 && !o.comingIn && !o.goingOut && driftOverlaps(o, W, H))
      .slice(want)
      .forEach((s) => {
        const out = driftExit(W, H);
        s.destX = out.x;
        s.destY = out.y;
        s.speedTo = driftPace.speed[1] * 1.35;
        s.goingOut = true;
      });
  }
  const inbound = symbols.filter((o) => o.comingIn).length;
  const leaving = symbols.some((o) => o.goingOut && o.wait <= 0 && driftOverlaps(o, W, H));
  if (inbound === 0 && (visible() < want || (leaving && visible() <= want))) {
    const gone = symbols.find((o) => o.wait > 0);
    if (gone) {
      const size = driftSize(gone.kind, W, H);
      gone.w = size.w;
      gone.h = size.h;
      driftEnter(gone, W, H);
      driftPaint(gone);
    }
  }
};
const driftHosts = () => [...document.querySelectorAll(".drift.live")];
const driftReduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let driftLast = 0;
const driftTick = (now) => {
  const dt = driftLast ? Math.min(0.05, (now - driftLast) / 1000) : 0.016;
  driftLast = now;
  driftHosts().forEach((host) => {
    if (!host._drift) driftBoot(host);
    if (!driftReduce) driftStep(host, dt);
  });
  requestAnimationFrame(driftTick);
};
requestAnimationFrame(driftTick);
