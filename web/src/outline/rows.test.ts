import { describe, expect, it } from "vitest";
import type { DiagramDocument, DiagramElement, LayoutEntry } from "../model/index.ts";
import { outlineRows } from "./rows.ts";

const doc = (elements: DiagramElement[], layout: LayoutEntry[]): DiagramDocument => ({
  version: 1,
  plugins: [],
  elements,
  style: { theme: { name: "default", colors: {}, fonts: {}, sizes: {}, spaces: {} }, classes: [], overrides: [] },
  layout,
});

describe("outline rows", () => {
  it("lists every element back to front, showing the label, the text, or the id", () => {
    const d = doc(
      [
        { kind: "node", id: "back", label: "Back", shape: "rect" },
        { kind: "node", id: "front", shape: "rect" },
        { kind: "text", id: "note", content: "Hello" },
        { kind: "edge", id: "back->front", from: "back", to: "front", label: "go" },
        { kind: "frame", id: "area", name: "Area" },
        { kind: "image", id: "shot", src: "shot.png" },
      ],
      [
        { id: "front", x: 10, y: 10 },
        { id: "note", x: 0, y: 0 },
        { id: "back", x: 0, y: 0 },
        { id: "area", x: 0, y: 0 },
        { id: "shot", x: 0, y: 0 },
        { id: "back->front", x: 0, y: 0 },
      ],
    );
    expect(outlineRows(d)).toEqual([
      { id: "front", label: "front" },
      { id: "note", label: "Hello" },
      { id: "back", label: "Back" },
      { id: "area", label: "Area" },
      { id: "shot", label: "shot" },
      { id: "back->front", label: "go" },
    ]);
  });
});
