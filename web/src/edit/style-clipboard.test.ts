import { describe, expect, it } from "vitest";
import { applyCommand } from "../commands/command.ts";
import type { DiagramDocument, DiagramElement, LayoutEntry } from "../model/index.ts";
import { styleOf } from "../style/of.ts";
import { monoMeasurer } from "../testing/measurer.ts";
import { copyStyle, pasteStyleCommand } from "./style-clipboard.ts";

const doc = (elements: DiagramElement[], layout: LayoutEntry[], overrides: DiagramDocument["style"]["overrides"] = []): DiagramDocument => ({
  version: 1,
  plugins: [],
  elements,
  style: { theme: { name: "default", colors: {}, fonts: {}, sizes: {}, spaces: {} }, classes: [], overrides },
  layout,
});

const node = (id: string): DiagramElement => ({ kind: "node", id, shape: "rect" });
const edge = (): DiagramElement => ({ kind: "edge", id: "a->b", from: "a", to: "b" });

describe("copy style and paste style", () => {
  it("copies the resolved fill, stroke, dash and text of one element", () => {
    const d = doc(
      [node("a")],
      [{ id: "a", x: 0, y: 0, w: 100, h: 50 }],
      [{ id: "a", props: { fill: "#abcdef", dash: "dashed", size: 18 } }],
    );
    const copied = copyStyle(d, "a");
    expect(copied).toMatchObject({ fill: "#abcdef", dash: "dashed", size: 18, stroke: "#1f4e79" });
    expect(copied).not.toHaveProperty("headEnd");
  });

  it("copies an edge's heads as well", () => {
    const d = doc(
      [node("a"), node("b"), edge()],
      [{ id: "a", x: 0, y: 0 }, { id: "b", x: 200, y: 0 }, { id: "a->b", x: 0, y: 0 }],
      [{ id: "a->b", props: { headEnd: "open", dash: "dashed", headStart: "dot" } }],
    );
    expect(copyStyle(d, "a->b")).toMatchObject({ dash: "dashed", headEnd: "open", headStart: "dot" });
  });

  it("pastes onto the selection as one command and skips properties the target does not have", () => {
    const d = doc(
      [node("a"), node("b"), edge()],
      [{ id: "a", x: 0, y: 0 }, { id: "b", x: 80, y: 0 }, { id: "a->b", x: 0, y: 0 }],
    );
    const copied = { fill: "#111111", dash: "dotted", size: 20, headEnd: "open" as const, headStart: "none" as const };
    const command = pasteStyleCommand(d, ["b", "a->b"], copied);
    expect(command?.type).toBe("batch");
    const after = command ? applyCommand(d, command).document : d;
    expect(styleOf(after, node("b")).fill).toBe("#111111");
    expect(styleOf(after, node("b")).dash).toBe("dotted");
    expect(styleOf(after, edge()).headEnd).toBe("open");
    expect(styleOf(after, edge())).not.toMatchObject({ fill: "#111111" });
  });

  it("is null when the copy is missing or nothing in the selection can take it", () => {
    const d = doc([{ kind: "image", id: "pic", src: "a.png" }], [{ id: "pic", x: 0, y: 0 }]);
    expect(copyStyle(d, "missing")).toBeNull();
    expect(pasteStyleCommand(d, ["pic"], { fill: "#fff" })).toBeNull();
  });
});
