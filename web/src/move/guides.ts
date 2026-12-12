// Alignment and equal-spacing hints for a drag. Alignment within the threshold moves the drag;
// an equal gap is only reported.

export interface GuideBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GuideLine {
  /** `x` is a vertical line, `y` a horizontal one. */
  axis: "x" | "y";
  at: number;
  from: number;
  to: number;
}

export interface SpacingHint {
  axis: "horizontal" | "vertical";
  gap: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DragGuides {
  dx: number;
  dy: number;
  lines: GuideLine[];
  spacing: SpacingHint[];
}

const shift = (boxes: GuideBox[], dx: number, dy: number): GuideBox[] =>
  boxes.map((b) => ({ ...b, x: b.x + dx, y: b.y + dy }));

function union(boxes: GuideBox[]): GuideBox | null {
  const first = boxes[0];
  if (!first) return null;
  let left = first.x;
  let top = first.y;
  let right = first.x + first.w;
  let bottom = first.y + first.h;
  for (const box of boxes) {
    left = Math.min(left, box.x);
    top = Math.min(top, box.y);
    right = Math.max(right, box.x + box.w);
    bottom = Math.max(bottom, box.y + box.h);
  }
  return { x: left, y: top, w: right - left, h: bottom - top };
}

const edgesOf = (box: GuideBox, axis: "x" | "y"): number[] =>
  axis === "x" ? [box.x, box.x + box.w / 2, box.x + box.w] : [box.y, box.y + box.h / 2, box.y + box.h];

function snapAxis(moving: GuideBox[], others: GuideBox[], axis: "x" | "y", threshold: number): { delta: number; ats: number[] } {
  const mine = moving.flatMap((box) => edgesOf(box, axis));
  const theirs = others.flatMap((box) => edgesOf(box, axis));
  let delta = 0;
  let best = Infinity;
  for (const from of mine) {
    for (const at of theirs) {
      const next = at - from;
      const abs = Math.abs(next);
      if (abs <= threshold && abs < best) {
        best = abs;
        delta = next;
      }
    }
  }
  if (best === Infinity) return { delta: 0, ats: [] };
  const ats = new Set<number>();
  for (const from of mine) {
    for (const at of theirs) {
      if (Math.abs(from + delta - at) < 0.01) ats.add(at);
    }
  }
  return { delta, ats: [...ats] };
}

function lineSpan(boxes: GuideBox[], axis: "x" | "y", at: number): { from: number; to: number } {
  const touching = boxes.filter((box) => edgesOf(box, axis).some((edge) => Math.abs(edge - at) < 0.01));
  const used = touching.length > 0 ? touching : boxes;
  if (axis === "x") {
    const ys = used.flatMap((box) => [box.y, box.y + box.h]);
    return { from: Math.min(...ys), to: Math.max(...ys) };
  }
  const xs = used.flatMap((box) => [box.x, box.x + box.w]);
  return { from: Math.min(...xs), to: Math.max(...xs) };
}

const overlaps = (a0: number, a1: number, b0: number, b1: number): boolean => a0 < b1 && b0 < a1;

function spacingHints(bounds: GuideBox, others: GuideBox[]): SpacingHint[] {
  const hints: SpacingHint[] = [];
  const row = others.filter((box) => overlaps(bounds.y, bounds.y + bounds.h, box.y, box.y + box.h));
  const before = row.filter((box) => box.x + box.w <= bounds.x + 0.5).sort((a, b) => b.x + b.w - (a.x + a.w))[0];
  const after = row.filter((box) => box.x >= bounds.x + bounds.w - 0.5).sort((a, b) => a.x - b.x)[0];
  if (before && after) {
    const gapBefore = bounds.x - (before.x + before.w);
    const gapAfter = after.x - (bounds.x + bounds.w);
    if (gapBefore > 0 && Math.abs(gapBefore - gapAfter) < 0.5) {
      const y = bounds.y + bounds.h / 2;
      const gap = Math.round(gapBefore);
      hints.push({ axis: "horizontal", gap, x1: before.x + before.w, y1: y, x2: bounds.x, y2: y });
      hints.push({ axis: "horizontal", gap, x1: bounds.x + bounds.w, y1: y, x2: after.x, y2: y });
    }
  }
  const column = others.filter((box) => overlaps(bounds.x, bounds.x + bounds.w, box.x, box.x + box.w));
  const above = column.filter((box) => box.y + box.h <= bounds.y + 0.5).sort((a, b) => b.y + b.h - (a.y + a.h))[0];
  const below = column.filter((box) => box.y >= bounds.y + bounds.h - 0.5).sort((a, b) => a.y - b.y)[0];
  if (above && below) {
    const gapAbove = bounds.y - (above.y + above.h);
    const gapBelow = below.y - (bounds.y + bounds.h);
    if (gapAbove > 0 && Math.abs(gapAbove - gapBelow) < 0.5) {
      const x = bounds.x + bounds.w / 2;
      const gap = Math.round(gapAbove);
      hints.push({ axis: "vertical", gap, x1: x, y1: above.y + above.h, x2: x, y2: bounds.y });
      hints.push({ axis: "vertical", gap, x1: x, y1: bounds.y + bounds.h, x2: x, y2: below.y });
    }
  }
  return hints;
}

/** How far to nudge a drag so its edges meet another element's, and the lines and gaps to draw. */
export function dragGuides(moving: GuideBox[], others: GuideBox[], dx: number, dy: number, threshold: number): DragGuides {
  const placed = shift(moving, dx, dy);
  const x = snapAxis(placed, others, "x", threshold);
  const y = snapAxis(placed, others, "y", threshold);
  const snapped = shift(placed, x.delta, y.delta);
  const bounds = union(snapped);
  const all = [...snapped, ...others];
  const lines: GuideLine[] = [
    ...x.ats.map((at) => ({ axis: "x" as const, at, ...lineSpan(all, "x", at) })),
    ...y.ats.map((at) => ({ axis: "y" as const, at, ...lineSpan(all, "y", at) })),
  ];
  return { dx: x.delta, dy: y.delta, lines, spacing: bounds ? spacingHints(bounds, others) : [] };
}
