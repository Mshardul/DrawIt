// The menu for the selection, opened from the canvas or the outline.
import type { Action } from "./actions.ts";
import { keyLabel } from "./key-label.ts";

/** Opens the menu at a screen point. Returns a function that closes it. */
export function openContextMenu(parent: HTMLElement, x: number, y: number, actions: readonly Action[], mac: boolean): () => void {
  const panel = document.createElement("div");
  panel.className = "context-menu";
  panel.setAttribute("role", "menu");
  let closed = false;
  const close = (): void => {
    if (closed) return;
    closed = true;
    panel.remove();
    document.removeEventListener("pointerdown", onPointer, true);
    document.removeEventListener("keydown", onKey);
  };
  const onPointer = (event: PointerEvent): void => {
    if (!panel.contains(event.target as Node)) close();
  };
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === "Escape") close();
  };
  let group: Action["menu"];
  for (const action of actions) {
    if (!action.menu) continue;
    if (group && action.menu !== group) {
      const separator = document.createElement("div");
      separator.className = "context-separator";
      separator.setAttribute("role", "separator");
      panel.append(separator);
    }
    group = action.menu;
    const row = document.createElement("button");
    row.type = "button";
    row.className = "context-item";
    row.setAttribute("role", "menuitem");
    row.textContent = action.title;
    row.disabled = !action.enabled();
    if (action.key) {
      const hint = document.createElement("kbd");
      hint.textContent = keyLabel(action.key, mac);
      row.append(hint);
    }
    row.addEventListener("click", () => {
      close();
      if (action.enabled()) action.run();
    });
    panel.append(row);
  }
  panel.style.left = `${String(x)}px`;
  panel.style.top = `${String(y)}px`;
  parent.append(panel);
  const box = panel.getBoundingClientRect();
  if (box.right > window.innerWidth) panel.style.left = `${String(Math.max(0, x - box.width))}px`;
  if (box.bottom > window.innerHeight) panel.style.top = `${String(Math.max(0, y - box.height))}px`;
  document.addEventListener("keydown", onKey);
  setTimeout(() => { document.addEventListener("pointerdown", onPointer, true); }, 0);
  return close;
}
