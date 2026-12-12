// Copy the resolved look of one element and paste it onto a selection, skipping what the target cannot take.
import type { Command } from "../commands/command.ts";
import type { DiagramDocument, DiagramElement, StyleProps } from "../model/index.ts";
import { elementsById } from "../model/lookup.ts";
import { styleOf } from "../style/of.ts";

const STROKE = ["stroke", "strokeWidth", "dash"] as const;
const TEXT = ["font", "size", "weight", "italic", "underline", "color", "align", "lineHeight"] as const;
const HEADS = ["headStart", "headEnd"] as const;

const FILLED = new Set<DiagramElement["kind"]>(["node", "shape", "text", "frame"]);
const STROKED = new Set<DiagramElement["kind"]>(["node", "shape", "text", "frame", "edge"]);
const LETTERED = new Set<DiagramElement["kind"]>(["node", "text", "frame", "edge"]);

function takes(kind: DiagramElement["kind"], key: keyof StyleProps): boolean {
  if (key === "fill") return FILLED.has(kind);
  if ((STROKE as readonly string[]).includes(key)) return STROKED.has(kind);
  if ((TEXT as readonly string[]).includes(key)) return LETTERED.has(kind);
  if ((HEADS as readonly string[]).includes(key)) return kind === "edge";
  return false;
}

/** The resolved fill, stroke, text and, for an edge, heads of one element. Null when it is missing. */
export function copyStyle(doc: DiagramDocument, id: string): StyleProps | null {
  const element = elementsById(doc).get(id);
  if (!element || element.kind === "unknown") return null;
  const resolved = styleOf(doc, element);
  const keys = [...(element.kind === "edge" ? HEADS : []), "fill" as const, ...STROKE, ...TEXT];
  const out: StyleProps = {};
  for (const key of keys) {
    if (!takes(element.kind, key)) continue;
    const value = resolved[key];
    if (value !== undefined) Object.assign(out, { [key]: value });
  }
  return out;
}

/** One command writing `copied` onto each target, leaving out properties that kind cannot take. */
export function pasteStyleCommand(doc: DiagramDocument, ids: readonly string[], copied: StyleProps): Command | null {
  const elements = elementsById(doc);
  const commands: Command[] = [];
  for (const id of ids) {
    const element = elements.get(id);
    if (!element || element.kind === "unknown") continue;
    const set: StyleProps = {};
    for (const key of Object.keys(copied) as (keyof StyleProps)[]) {
      if (!takes(element.kind, key)) continue;
      const value = copied[key];
      if (value !== undefined) Object.assign(set, { [key]: value });
    }
    if (Object.keys(set).length > 0) commands.push({ type: "setStyle", target: { kind: "el", id }, set });
  }
  const [only] = commands;
  if (!only) return null;
  return commands.length === 1 ? only : { type: "batch", commands };
}
