import { describe, expect, it } from "vitest";
import { dragGuides, type GuideBox } from "./guides.ts";

const box = (x: number, y: number, w = 100, h = 50): GuideBox => ({ x, y, w, h });

describe("alignment guides", () => {
  it("snaps a moving box's left edge to another box's left edge and draws that line", () => {
    const guides = dragGuides([box(4, 40)], [box(0, 200)], 0, 0, 6);
    expect(guides.dx).toBe(-4);
    expect(guides.dy).toBe(0);
    expect(guides.lines).toContainEqual(expect.objectContaining({ axis: "x", at: 0 }));
  });

  it("snaps to the nearest edge within the threshold and ignores one outside it", () => {
    const guides = dragGuides([box(50, 0)], [box(0, 0), box(200, 0)], 4, 0, 6);
    expect(guides.dx).toBe(-4);
    expect(guides.lines.some((line) => line.at === 200)).toBe(false);
  });

  it("snaps a centre to a centre", () => {
    const guides = dragGuides([box(0, -6, 100, 40)], [box(0, 0, 80, 20)], 0, 0, 6);
    expect(guides.dy).toBe(-4);
    expect(guides.lines).toContainEqual(expect.objectContaining({ axis: "y", at: 10 }));
  });

  it("does not move the box for an equal gap, and reports the gap", () => {
    const moving = box(140, 0, 40, 40);
    const left = box(0, 0, 40, 40);
    const right = box(280, 0, 40, 40);
    const guides = dragGuides([moving], [left, right], 0, 0, 6);
    expect(guides.dx).toBe(0);
    expect(guides.dy).toBe(0);
    expect(guides.spacing).toEqual([
      expect.objectContaining({ axis: "horizontal", gap: 100 }),
      expect.objectContaining({ axis: "horizontal", gap: 100 }),
    ]);
  });

  it("leaves a box that is already clear of every other edge where it is", () => {
    const guides = dragGuides([box(40, 40)], [box(200, 200)], 3, 5, 6);
    expect(guides).toMatchObject({ dx: 0, dy: 0, lines: [], spacing: [] });
  });
});
