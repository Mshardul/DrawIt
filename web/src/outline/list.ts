// The outline tab: one row per element, back to front. A row selects, edits and opens the menu.
import type { DiagramDocument } from "../model/index.ts";
import { outlineRows } from "./rows.ts";

export interface OutlineListHost {
  onSelect(id: string, additive: boolean): void;
  onEdit(id: string): void;
  onMenu(id: string, event: MouseEvent): void;
}

export interface OutlineList {
  element: HTMLElement;
  update(doc: DiagramDocument | null, selection: readonly string[]): void;
}

export function createOutlineList(host: OutlineListHost): OutlineList {
  const element = document.createElement("div");
  element.className = "outline";
  element.setAttribute("role", "listbox");
  element.setAttribute("aria-label", "Outline");
  let signature = "";
  let shown = "";

  const update = (doc: DiagramDocument | null, selection: readonly string[]): void => {
    const rows = doc ? outlineRows(doc) : [];
    const next = rows.map((row) => `${row.id}\0${row.label}`).join("\n");
    if (next !== signature) {
      signature = next;
      element.replaceChildren(...rows.map((row) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "outline-row";
        button.setAttribute("role", "option");
        button.dataset["id"] = row.id;
        button.textContent = row.label;
        button.addEventListener("click", (event) => {
          host.onSelect(row.id, event.shiftKey || event.metaKey || event.ctrlKey);
        });
        button.addEventListener("dblclick", () => { host.onEdit(row.id); });
        button.addEventListener("contextmenu", (event) => {
          event.preventDefault();
          host.onMenu(row.id, event);
        });
        return button;
      }));
    }
    const key = selection.join("\0");
    for (const button of element.querySelectorAll<HTMLButtonElement>(".outline-row")) {
      button.setAttribute("aria-selected", String(selection.includes(button.dataset["id"] ?? "")));
    }
    if (key !== shown) {
      shown = key;
      element.querySelector<HTMLElement>("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
    }
  };

  return { element, update };
}
