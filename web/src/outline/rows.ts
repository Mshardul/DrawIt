// The outline lists every element in layout order, back to front.
import type { DiagramDocument, DiagramElement } from "../model/index.ts";
import { elementsById } from "../model/lookup.ts";
import { stackOrder } from "../render/boxes.ts";

export interface OutlineRow {
  id: string;
  label: string;
}

/** The words a row shows: the label, or the text, or the id. */
export function outlineLabel(element: DiagramElement): string {
  if (element.kind === "text") return element.content.trim() || element.id;
  if (element.kind === "frame") return element.name?.trim() || element.id;
  if (element.kind === "node" || element.kind === "edge") return element.label?.trim() || element.id;
  return element.id;
}

/** One row per element that exists, from the back of the stack to the front. */
export function outlineRows(doc: DiagramDocument): OutlineRow[] {
  const elements = elementsById(doc);
  return stackOrder(doc).flatMap((id) => {
    const element = elements.get(id);
    return element ? [{ id, label: outlineLabel(element) }] : [];
  });
}
