import { describe, expect, it } from "vitest";
import { History } from "../commands/history.ts";
import type { DiagramDocument, DiagramElement, LayoutEntry } from "../model/index.ts";
import { clickSelection, contextSelection, hitTest, idsInRect, selectAll } from "./select.ts";
import { monoMeasurer } from "../testing/measurer.ts";

const doc = (elements: DiagramElement[], layout: LayoutEntry[]): DiagramDocument => ({
  version: 1,
  plugins: [],
  elements,
  style: { theme: { name: "default", colors: {}, fonts: {}, sizes: {}, spaces: {} }, classes: [], overrides: [] },
  layout,
});

const sample = doc(
  [
    { kind: "node", id: "box", shape: "rect" },
    { kind: "node", id: "oval", shape: "ellipse" },
    { kind: "text", id: "note", content: "hi" },
    { kind: "frame", id: "frame" },
    { kind: "edge", id: "e", from: "box", to: "oval" },
    { kind: "node", id: "lock", shape: "rect" },
  ],
  [
    { id: "frame", x: 0, y: 0, w: 1000, h: 1000 },
    { id: "box", x: 0, y: 0, w: 100, h: 50 },
    { id: "oval", x: 200, y: 0, w: 100, h: 100 },
    { id: "note", x: 0, y: 200 },
    { id: "e", x: 0, y: 0 },
    { id: "lock", x: 400, y: 0, w: 100, h: 50, locked: true },
  ],
);

describe("selection", () => {
  it("a click hits the rectangle under the point", () => {
    expect(hitTest(sample, monoMeasurer, { x: 50, y: 25 })).toBe("box");
    expect(hitTest(sample, monoMeasurer, { x: 150, y: 25 })).toBeNull();
  });

  it("a click on an ellipse corner misses, and on its body hits", () => {
    expect(hitTest(sample, monoMeasurer, { x: 202, y: 10 })).toBeNull();
    expect(hitTest(sample, monoMeasurer, { x: 250, y: 50 })).toBe("oval");
  });

  describe("a pack shape", () => {
    const pack = doc([{ kind: "node", id: "db", shape: "arch.database" }], [{ id: "db", x: 100, y: 100, w: 96, h: 112 }]);

    it("is hit inside its outline and missed in a corner of its box", () => {
      expect(hitTest(pack, monoMeasurer, { x: 148, y: 156 })).toBe("db");
      expect(hitTest(pack, monoMeasurer, { x: 101, y: 101 })).toBeNull();
      expect(hitTest(pack, monoMeasurer, { x: 195, y: 101 })).toBeNull();
    });

    it("is hit within the pointer reach of its outline, which grows as the view zooms out", () => {
      // The outline passes through (100, 116), the left side of the rounded top.
      expect(hitTest(pack, monoMeasurer, { x: 97, y: 116 })).toBe("db");
      expect(hitTest(pack, monoMeasurer, { x: 93, y: 116 })).toBeNull();
      expect(hitTest(pack, monoMeasurer, { x: 93, y: 116 }, 0.5)).toBe("db");
    });

    it("is still selected by a drag-box over a corner of its box", () => {
      expect(idsInRect(pack, monoMeasurer, { x: 90, y: 90, w: 15, h: 15 })).toEqual(["db"]);
    });
  });

  describe("a shape drawn with strokes only", () => {
    // The boundary lies over the node, as one placed later does.
    const bounded = doc(
      [
        { kind: "node", id: "inside", shape: "rect" },
        { kind: "node", id: "boundary", shape: "c4.boundary" },
      ],
      [
        { id: "inside", x: 100, y: 60, w: 60, h: 40 },
        { id: "boundary", x: 0, y: 0, w: 256, h: 160 },
      ],
    );

    it("is hit on its outline and not inside it, so what lies behind it can be clicked", () => {
      expect(hitTest(bounded, monoMeasurer, { x: 130, y: 80 })).toBe("inside");
      expect(hitTest(bounded, monoMeasurer, { x: 30, y: 120 })).toBeNull();
      expect(hitTest(bounded, monoMeasurer, { x: 128, y: 1 })).toBe("boundary");
      expect(hitTest(bounded, monoMeasurer, { x: 255, y: 80 })).toBe("boundary");
    });

    it("is still selected by a drag-box that touches it", () => {
      expect(idsInRect(bounded, monoMeasurer, { x: 20, y: 110, w: 10, h: 10 })).toEqual(["boundary"]);
    });
  });

  it("the topmost overlapping element wins", () => {
    const overlapping = doc(
      [
        { kind: "node", id: "under", shape: "rect" },
        { kind: "node", id: "over", shape: "rect" },
      ],
      [
        { id: "under", x: 0, y: 0, w: 100, h: 100 },
        { id: "over", x: 50, y: 50, w: 100, h: 100 },
      ],
    );
    expect(hitTest(overlapping, monoMeasurer, { x: 75, y: 75 })).toBe("over");
    expect(hitTest(overlapping, monoMeasurer, { x: 25, y: 25 })).toBe("under");
  });

  it("unknown elements are not hit, and a frame is not hit inside its outline", () => {
    expect(hitTest(sample, monoMeasurer, { x: 800, y: 800 })).toBeNull();
  });

  it("an image is hit anywhere in its box", () => {
    const pictured = doc([{ kind: "image", id: "pic", src: "assets/x.png" }], [{ id: "pic", x: 100, y: 100, w: 200, h: 100 }]);
    expect(hitTest(pictured, monoMeasurer, { x: 200, y: 150 })).toBe("pic");
    expect(hitTest(pictured, monoMeasurer, { x: 50, y: 150 })).toBeNull();
    expect(idsInRect(pictured, monoMeasurer, { x: 0, y: 0, w: 150, h: 150 })).toEqual(["pic"]);
    expect(selectAll(pictured, monoMeasurer)).toEqual(["pic"]);
  });

  describe("frames", () => {
    const framed = doc(
      [
        { kind: "frame", id: "f", name: "Group" },
        { kind: "node", id: "n", shape: "rect" },
      ],
      [
        { id: "f", x: 100, y: 100, w: 400, h: 300 },
        { id: "n", x: 150, y: 150, w: 100, h: 50 },
      ],
    );

    it("is hit on its outline and not inside it, so what is inside stays clickable", () => {
      expect(hitTest(framed, monoMeasurer, { x: 100, y: 250 })).toBe("f");
      expect(hitTest(framed, monoMeasurer, { x: 300, y: 399 })).toBe("f");
      expect(hitTest(framed, monoMeasurer, { x: 400, y: 300 })).toBeNull();
      expect(hitTest(framed, monoMeasurer, { x: 200, y: 175 })).toBe("n");
    });

    it("is hit on its name, which sits above its top left", () => {
      expect(hitTest(framed, monoMeasurer, { x: 120, y: 90 })).toBe("f");
      expect(hitTest(framed, monoMeasurer, { x: 300, y: 90 })).toBeNull();
    });

    it("the outline reach is a fixed number of screen px", () => {
      expect(hitTest(framed, monoMeasurer, { x: 103, y: 250 }, 1)).toBe("f");
      expect(hitTest(framed, monoMeasurer, { x: 103, y: 250 }, 4)).toBeNull();
    });

    it("a drag-box inside the frame does not take it, and one that crosses its outline does", () => {
      expect(idsInRect(framed, monoMeasurer, { x: 120, y: 120, w: 200, h: 200 })).toEqual(["n"]);
      expect(idsInRect(framed, monoMeasurer, { x: 50, y: 150, w: 100, h: 100 })).toEqual(["f", "n"]);
    });

    it("a drag-box around the whole frame takes it", () => {
      expect(idsInRect(framed, monoMeasurer, { x: 0, y: 0, w: 900, h: 900 })).toEqual(["f", "n"]);
    });

    it("a drag-box that holds only the name takes the frame", () => {
      expect(idsInRect(framed, monoMeasurer, { x: 100, y: 70, w: 50, h: 28 })).toEqual(["f"]);
    });

    it("select all includes unlocked frames and skips locked ones", () => {
      expect(selectAll(framed, monoMeasurer)).toEqual(["f", "n"]);
      const locked = { ...framed, layout: framed.layout.map((e) => (e.id === "f" ? { ...e, locked: true } : e)) };
      expect(selectAll(locked, monoMeasurer)).toEqual(["n"]);
    });
  });

  it("a click on an edge's path hits the edge, and a click a little beside it does too", () => {
    expect(hitTest(sample, monoMeasurer, { x: 150, y: 37.5 })).toBe("e");
    expect(hitTest(sample, monoMeasurer, { x: 150, y: 40 })).toBe("e");
  });

  it("a click further from an edge than the pointer reach misses it", () => {
    expect(hitTest(sample, monoMeasurer, { x: 150, y: 25 })).toBeNull();
  });

  it("the reach is a fixed number of screen px, so it is smaller in the world when zoomed in", () => {
    const point = { x: 150, y: 41 };
    expect(hitTest(sample, monoMeasurer, point, 1)).toBe("e");
    expect(hitTest(sample, monoMeasurer, point, 4)).toBeNull();
  });

  it("an edge and a shape share one z-order", () => {
    const cross = (edgeOnTop: boolean): DiagramDocument =>
      doc(
        [
          { kind: "node", id: "a", shape: "rect" },
          { kind: "node", id: "b", shape: "rect" },
          { kind: "node", id: "wide", shape: "rect" },
          { kind: "edge", id: "e", from: "a", to: "b" },
        ],
        [
          { id: "a", x: 0, y: 0, w: 100, h: 50 },
          { id: "b", x: 300, y: 0, w: 100, h: 50 },
          ...(edgeOnTop
            ? [{ id: "wide", x: 150, y: 0, w: 100, h: 50 }, { id: "e", x: 0, y: 0 }]
            : [{ id: "e", x: 0, y: 0 }, { id: "wide", x: 150, y: 0, w: 100, h: 50 }]),
        ],
      );
    expect(hitTest(cross(true), monoMeasurer, { x: 200, y: 25 })).toBe("e");
    expect(hitTest(cross(false), monoMeasurer, { x: 200, y: 25 })).toBe("wide");
  });

  it("an edge with no layout entry can be hit", () => {
    const unplaced = doc(
      [
        { kind: "node", id: "a", shape: "rect" },
        { kind: "node", id: "b", shape: "rect" },
        { kind: "edge", id: "e", from: "a", to: "b" },
      ],
      [{ id: "a", x: 0, y: 0, w: 100, h: 50 }, { id: "b", x: 300, y: 0, w: 100, h: 50 }],
    );
    expect(hitTest(unplaced, monoMeasurer, { x: 200, y: 25 })).toBe("e");
  });

  it("a text box is hit by its box, and a locked element can still be clicked", () => {
    expect(hitTest(sample, monoMeasurer, { x: 10, y: 210 })).toBe("note");
    expect(hitTest(sample, monoMeasurer, { x: 450, y: 25 })).toBe("lock");
  });

  it("a right-click selects the element under the pointer and keeps a selection it already belongs to", () => {
    expect(contextSelection(["a"], "b")).toEqual(["b"]);
    expect(contextSelection(["a", "b"], "b")).toEqual(["a", "b"]);
    expect(contextSelection(["a"], null)).toEqual(["a"]);
  });

  it("a plain click selects one element, and an empty click clears", () => {
    expect(clickSelection(["a"], "b", false)).toEqual(["b"]);
    expect(clickSelection(["a"], null, false)).toEqual([]);
  });

  it("a click on an already selected element keeps the selection for a drag", () => {
    expect(clickSelection(["a", "b"], "b", false)).toEqual(["a", "b"]);
  });

  it("shift or Cmd/Ctrl click toggles an element and an empty additive click keeps the selection", () => {
    expect(clickSelection(["a"], "b", true)).toEqual(["a", "b"]);
    expect(clickSelection(["a", "b"], "a", true)).toEqual(["b"]);
    expect(clickSelection(["a"], null, true)).toEqual(["a"]);
  });

  it("drag-box selects every drawn element and edge it overlaps, in z-order, skipping locked ones", () => {
    expect(idsInRect(sample, monoMeasurer, { x: 90, y: 40, w: 130, h: 20 })).toEqual(["box", "oval", "e"]);
    expect(idsInRect(sample, monoMeasurer, { x: 390, y: 0, w: 200, h: 100 })).toEqual([]);
  });

  it("drag-box selects an edge it crosses even when it holds neither end", () => {
    expect(idsInRect(sample, monoMeasurer, { x: 140, y: 30, w: 20, h: 20 })).toEqual(["e"]);
  });

  it("drag-box accepts a rectangle dragged up and to the left", () => {
    expect(idsInRect(sample, monoMeasurer, { x: 220, y: 60, w: -130, h: -20 })).toEqual(["box", "oval", "e"]);
  });

  it("select all selects the drawn, unlocked elements and the edges", () => {
    expect(selectAll(sample, monoMeasurer)).toEqual(["frame", "box", "oval", "note", "e"]);
  });

  it("a locked edge can be clicked but is skipped by drag-box and select all", () => {
    const locked = doc(sample.elements, sample.layout.map((entry) => (entry.id === "e" ? { ...entry, locked: true } : entry)));
    expect(hitTest(locked, monoMeasurer, { x: 150, y: 37.5 })).toBe("e");
    expect(idsInRect(locked, monoMeasurer, { x: 140, y: 30, w: 20, h: 20 })).toEqual([]);
    expect(selectAll(locked, monoMeasurer)).not.toContain("e");
  });

  it("undo and redo restore the selection", () => {
    const history = new History(sample);
    history.selection = ["box"];
    history.execute({ type: "setLayout", changes: [{ id: "oval", set: { x: 300 } }] }, { selection: ["oval", "note"] });
    expect(history.selection).toEqual(["oval", "note"]);
    history.undo();
    expect(history.selection).toEqual(["box"]);
    history.redo();
    expect(history.selection).toEqual(["oval", "note"]);
  });
});

describe("selection of a labelled edge", () => {
  const labelled = doc(
    sample.elements.map((e) => (e.id === "e" && e.kind === "edge" ? { ...e, label: "label here" } : e)),
    sample.layout,
  );

  it("a click on the label hits the edge, even where the path is further away than the pointer reach", () => {
    expect(hitTest(sample, monoMeasurer, { x: 120, y: 27 })).toBeNull();
    expect(hitTest(labelled, monoMeasurer, { x: 120, y: 27 })).toBe("e");
  });

  it("a click outside the label and away from the path still misses", () => {
    expect(hitTest(labelled, monoMeasurer, { x: 120, y: 15 })).toBeNull();
  });

  it("a shape drawn above the edge is hit before the label under it", () => {
    const over = doc(
      [...labelled.elements, { kind: "node", id: "cover", shape: "rect" }],
      [...labelled.layout, { id: "cover", x: 110, y: 20, w: 60, h: 30 }],
    );
    expect(hitTest(over, monoMeasurer, { x: 120, y: 27 })).toBe("cover");
  });
});
