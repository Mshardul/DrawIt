const NS = "http://www.w3.org/2000/svg";

type Kind = { a: number; draw: () => SVGSVGElement };

type SymbolState = {
  el: HTMLElement;
  kind: Kind;
  w: number;
  h: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
  speedTo: number;
  rot: number;
  spin: number;
  spinTo: number;
  spinAt: number;
  destX: number;
  destY: number;
  wait: number;
  comingIn: boolean;
  goingOut: boolean;
  stay: number;
};

const pace = { speed: [26, 58] as const, spin: [-48, 48] as const, spinEvery: [1.6, 3.4] as const, turn: 2.4 };

const rand = (a: number, b: number): number => a + Math.random() * (b - a);
const clamp = (n: number, a: number, b: number): number => Math.max(a, Math.min(b, n));
const ang = (from: number, to: number): number => {
  let d = to - from;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
};
const scale = (width: number, height: number): number => Math.sqrt((width * height) / (1100 * 560));

export function driftWant(width: number, height: number, base = 15): number {
  return Math.max(8, Math.round(base * scale(width, height)));
}

const svg = (box: string, draw: (node: SVGSVGElement) => void): SVGSVGElement => {
  const node = document.createElementNS(NS, "svg");
  node.setAttribute("viewBox", box);
  node.setAttribute("fill", "none");
  node.setAttribute("stroke", "currentColor");
  node.setAttribute("stroke-width", "2");
  draw(node);
  return node;
};
const add = (parent: SVGSVGElement, name: string, attrs: Record<string, string>): void => {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  parent.append(node);
};

const kinds: Kind[] = [
  { a: 80 / 42, draw: () => svg("0 0 80 42", (node) => { add(node, "rect", { x: "2", y: "2", width: "76", height: "38", rx: "4" }); }) },
  { a: 1, draw: () => svg("0 0 56 56", (node) => { add(node, "circle", { cx: "28", cy: "28", r: "24" }); }) },
  { a: 1, draw: () => svg("0 0 64 64", (node) => { add(node, "polygon", { points: "32,4 60,32 32,60 4,32" }); }) },
  { a: 86 / 40, draw: () => svg("0 0 86 40", (node) => { add(node, "ellipse", { cx: "43", cy: "20", rx: "40", ry: "16" }); }) },
  { a: 1, draw: () => svg("0 0 48 48", (node) => { add(node, "polygon", { points: "24,4 44,40 4,40" }); }) },
  {
    a: 1,
    draw: () =>
      svg("0 0 52 52", (node) => {
        add(node, "path", { d: "M8 40h20a8 8 0 008-8V12" });
        add(node, "polygon", { points: "36,12 28,24 44,24", fill: "currentColor", stroke: "none" });
      }),
  },
  { a: 58 / 34, draw: () => svg("0 0 58 34", (node) => { add(node, "rect", { x: "2", y: "2", width: "54", height: "30", rx: "10" }); }) },
  {
    a: 1,
    draw: () =>
      svg("0 0 44 44", (node) => {
        add(node, "circle", { cx: "10", cy: "12", r: "5", fill: "currentColor", stroke: "none" });
        add(node, "circle", { cx: "34", cy: "12", r: "5", fill: "currentColor", stroke: "none" });
        add(node, "circle", { cx: "22", cy: "34", r: "5", fill: "currentColor", stroke: "none" });
        add(node, "path", { d: "M14 16L20 30M30 16L24 30M15 12h14" });
      }),
  },
];

const sizeOf = (kind: Kind, width: number, height: number): { w: number; h: number } => {
  const w = rand(30, 124) * clamp(scale(width, height), 0.72, 1.7);
  return { w, h: w / kind.a };
};
const overlaps = (s: SymbolState, width: number, height: number): boolean =>
  s.x + s.w / 2 > 0 && s.x - s.w / 2 < width && s.y + s.h / 2 > 0 && s.y - s.h / 2 < height;
const outside = (s: SymbolState, width: number, height: number): boolean =>
  s.x + s.w / 2 < 0 || s.x - s.w / 2 > width || s.y + s.h / 2 < 0 || s.y - s.h / 2 > height;
const inside = (width: number, height: number): { x: number; y: number } => ({
  x: rand(width * 0.08, width * 0.92),
  y: rand(height * 0.08, height * 0.92),
});
const across = (s: SymbolState, width: number, height: number): { x: number; y: number } => {
  const min = Math.min(width, height) * 0.38;
  for (let i = 0; i < 10; i++) {
    const dest = inside(width, height);
    if (Math.hypot(dest.x - s.x, dest.y - s.y) >= min) return dest;
  }
  return inside(width, height);
};
const exit = (width: number, height: number): { x: number; y: number } => {
  const side = (Math.random() * 4) | 0;
  if (side === 0) return { x: rand(width * 0.1, width * 0.9), y: -80 };
  if (side === 1) return { x: rand(width * 0.1, width * 0.9), y: height + 80 };
  if (side === 2) return { x: -80, y: rand(height * 0.1, height * 0.9) };
  return { x: width + 80, y: rand(height * 0.1, height * 0.9) };
};
const paint = (s: SymbolState): void => {
  s.el.style.width = `${String(s.w)}px`;
  s.el.style.height = `${String(s.h)}px`;
  s.el.style.transform = `translate(${String(s.x - s.w / 2)}px, ${String(s.y - s.h / 2)}px)`;
  const inner = s.el.firstElementChild;
  if (inner instanceof HTMLElement) inner.style.transform = `rotate(${String(s.rot)}deg)`;
};
const park = (s: SymbolState): void => {
  s.wait = 1;
  s.comingIn = false;
  s.goingOut = false;
  s.x = -800;
  s.y = -800;
  paint(s);
};
const enter = (s: SymbolState, width: number, height: number): void => {
  const side = (Math.random() * 4) | 0;
  if (side === 0) {
    s.x = rand(width * 0.12, width * 0.88);
    s.y = -s.h / 2 - 2;
  }
  if (side === 1) {
    s.x = rand(width * 0.12, width * 0.88);
    s.y = height + s.h / 2 + 2;
  }
  if (side === 2) {
    s.x = -s.w / 2 - 2;
    s.y = rand(height * 0.12, height * 0.88);
  }
  if (side === 3) {
    s.x = width + s.w / 2 + 2;
    s.y = rand(height * 0.12, height * 0.88);
  }
  const dest = across(s, width, height);
  s.destX = dest.x;
  s.destY = dest.y;
  s.angle = Math.atan2(dest.y - s.y, dest.x - s.x);
  s.wait = 0;
  s.comingIn = true;
  s.goingOut = false;
  s.stay = rand(12, 20);
};

export function nodesMark(hero = false): HTMLElement {
  const mark = document.createElement("span");
  mark.className = hero ? "mk mk-hero" : "mk";
  const node = document.createElementNS(NS, "svg");
  node.setAttribute("viewBox", "0 0 16 16");
  const circle = (cx: string, cy: string): void => {
    const dot = document.createElementNS(NS, "circle");
    dot.setAttribute("cx", cx);
    dot.setAttribute("cy", cy);
    dot.setAttribute("r", "1.7");
    dot.setAttribute("fill", "currentColor");
    node.append(dot);
  };
  circle("4", "4.5");
  circle("12", "4.5");
  circle("8", "12");
  const links = document.createElementNS(NS, "path");
  links.setAttribute("d", "M5.4 5.6L7.1 10.6M10.6 5.6L8.9 10.6M5.7 4.5h4.6");
  links.setAttribute("fill", "none");
  links.setAttribute("stroke", "currentColor");
  links.setAttribute("stroke-width", "1.2");
  links.setAttribute("stroke-linecap", "round");
  node.append(links);
  mark.append(node);
  return mark;
}

export function driftField(): HTMLElement {
  const host = document.createElement("div");
  host.className = "art drift";
  for (let i = 0; i < 40; i++) {
    const kind = kinds[i % kinds.length] ?? kinds[0];
    if (!kind) return host;
    const sym = document.createElement("span");
    sym.className = "sym";
    const inner = document.createElement("i");
    inner.append(kind.draw());
    sym.append(inner);
    host.append(sym);
  }
  return host;
}

export function startDrift(host: HTMLElement): () => void {
  const width = host.clientWidth;
  const height = host.clientHeight;
  const want = driftWant(width, height);
  const symbols: SymbolState[] = [...host.querySelectorAll<HTMLElement>(".sym")].map((el, i) => {
    const kind = kinds[i % kinds.length] ?? kinds[0];
    if (!kind) throw new Error("missing symbol");
    const size = sizeOf(kind, width, height);
    const state: SymbolState = {
      el, kind, w: size.w, h: size.h,
      x: rand(width * 0.12, width * 0.88),
      y: rand(height * 0.12, height * 0.88),
      angle: rand(0, Math.PI * 2),
      speed: rand(pace.speed[0], pace.speed[1]),
      speedTo: rand(pace.speed[0], pace.speed[1]),
      rot: rand(0, 360),
      spin: rand(pace.spin[0], pace.spin[1]),
      spinTo: rand(pace.spin[0], pace.spin[1]),
      spinAt: rand(0.4, pace.spinEvery[1]),
      destX: 0, destY: 0, wait: 0,
      comingIn: false, goingOut: false,
      stay: rand(10, 18),
    };
    const dest = across(state, width, height);
    state.destX = dest.x;
    state.destY = dest.y;
    if (i >= want) park(state);
    else paint(state);
    return state;
  });
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame: number | null = null;
  let last = 0;
  const step = (now: number): void => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    const W = host.clientWidth;
    const H = host.clientHeight;
    const count = driftWant(W, H);
    symbols.forEach((s) => {
      if (s.wait > 0) return;
      s.spinAt -= dt;
      if (s.spinAt <= 0) {
        s.spinTo = rand(pace.spin[0], pace.spin[1]);
        if (Math.random() < 0.28) s.spinTo = -s.spinTo;
        s.spinAt = rand(pace.spinEvery[0], pace.spinEvery[1]);
        s.speedTo = rand(pace.speed[0], pace.speed[1]);
      }
      if (!s.comingIn && !s.goingOut) {
        s.stay -= dt;
        if (s.stay <= 0) {
          const out = exit(W, H);
          s.destX = out.x;
          s.destY = out.y;
          s.speedTo = pace.speed[1] * 1.35;
          s.goingOut = true;
        }
      }
      s.spin += (s.spinTo - s.spin) * Math.min(1, dt * 1.4);
      s.speed += (s.speedTo - s.speed) * Math.min(1, dt * 0.8);
      s.rot += s.spin * dt;
      const dx = s.destX - s.x;
      const dy = s.destY - s.y;
      s.angle += clamp(ang(s.angle, Math.atan2(dy, dx)), -pace.turn * dt, pace.turn * dt);
      if (!s.comingIn && !s.goingOut) s.angle += (Math.random() - 0.5) * 0.55 * dt;
      s.x += Math.cos(s.angle) * s.speed * dt;
      s.y += Math.sin(s.angle) * s.speed * dt;
      if (s.comingIn && s.x > s.w * 0.2 && s.x < W - s.w * 0.2 && s.y > s.h * 0.2 && s.y < H - s.h * 0.2) s.comingIn = false;
      if (Math.hypot(dx, dy) < 36 && !s.goingOut) {
        const dest = across(s, W, H);
        s.destX = dest.x;
        s.destY = dest.y;
      }
      paint(s);
    });
    const visible = (): number => symbols.filter((s) => s.wait <= 0 && overlaps(s, W, H)).length;
    symbols.forEach((s) => {
      if (s.wait <= 0 && !s.comingIn && outside(s, W, H)) park(s);
    });
    if (visible() > count) {
      symbols
        .filter((s) => s.wait <= 0 && !s.comingIn && !s.goingOut && overlaps(s, W, H))
        .slice(count)
        .forEach((s) => {
          const out = exit(W, H);
          s.destX = out.x;
          s.destY = out.y;
          s.speedTo = pace.speed[1] * 1.35;
          s.goingOut = true;
        });
    }
    const inbound = symbols.filter((s) => s.comingIn).length;
    const leaving = symbols.some((s) => s.goingOut && s.wait <= 0 && overlaps(s, W, H));
    if (inbound === 0 && (visible() < count || (leaving && visible() <= count))) {
      const gone = symbols.find((s) => s.wait > 0);
      if (gone) {
        const size = sizeOf(gone.kind, W, H);
        gone.w = size.w;
        gone.h = size.h;
        enter(gone, W, H);
        paint(gone);
      }
    }
    frame = requestAnimationFrame(step);
  };
  const pause = (): void => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    last = 0;
  };
  const syncMotion = (): void => {
    if (motion.matches) pause();
    else if (frame === null) frame = requestAnimationFrame(step);
  };
  motion.addEventListener("change", syncMotion);
  syncMotion();
  return () => {
    motion.removeEventListener("change", syncMotion);
    pause();
  };
}
