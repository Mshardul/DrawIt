import { LAYOUT_PARTS, PART_NAMES, type LayoutPart } from "./layout.ts";
import type { Tool } from "./tool.ts";

export interface ActionKey {
  key: string;
  code?: string;
  mod?: boolean;
  /** When omitted, Shift does not affect the match. */
  shift?: boolean;
  alt?: boolean;
}

export type ActionGroup = "tools" | "editing" | "view" | "files";

export interface Action {
  id: string;
  title: string;
  group: ActionGroup;
  key?: ActionKey | readonly ActionKey[];
  /** Save still runs while a text field is focused. */
  duringTyping?: boolean;
  enabled: () => boolean;
  run: () => void;
}

export interface KeyPress {
  key: string;
  code?: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  preventDefault?: () => void;
}

export interface ActionHost {
  save(): void;
  undo(): void;
  redo(): void;
  toggleGrid(): void;
  toggleSnap(): void;
  zoomIn(): void;
  zoomOut(): void;
  resetZoom(): void;
  zoomToFit(): void;
  zoomToSelection(): void;
  setTool(tool: Tool): void;
  canEdit(): boolean;
  openPreferences(): void;
  toggleShown(part: LayoutPart): void;
}

export function chordsOf(action: Action): readonly ActionKey[] {
  const key = action.key;
  if (key === undefined) return [];
  return "key" in key ? [key] : key;
}

export function keyMatches(chord: ActionKey, event: KeyPress): boolean {
  const mod = Boolean(event.metaKey || event.ctrlKey);
  if (Boolean(chord.mod) !== mod) return false;
  if (chord.shift !== undefined && chord.shift !== Boolean(event.shiftKey)) return false;
  if (chord.alt !== undefined && chord.alt !== Boolean(event.altKey)) return false;
  if (chord.code !== undefined && event.code === chord.code) return true;
  return event.key.toLowerCase() === chord.key.toLowerCase();
}

export function dispatchKey(actions: readonly Action[], event: KeyPress, typing = false): boolean {
  for (const action of actions) {
    if (!chordsOf(action).some((chord) => keyMatches(chord, event))) continue;
    if ((typing && !action.duringTyping) || !action.enabled()) return false;
    event.preventDefault?.();
    action.run();
    return true;
  }
  return false;
}

const always = (): boolean => true;

export function editorActions(host: ActionHost): Action[] {
  const tool = (id: string, title: string, value: Tool): Action => ({
    id, title, group: "tools", enabled: always, run: () => { host.setTool(value); },
  });
  return [
    { id: "save", title: "Save", group: "files", duringTyping: true, enabled: always, run: () => { host.save(); } },
    { id: "undo", title: "Undo", group: "editing", enabled: () => host.canEdit(), run: () => { host.undo(); } },
    { id: "redo", title: "Redo", group: "editing", enabled: () => host.canEdit(), run: () => { host.redo(); } },
    { id: "grid", title: "Grid", group: "view", enabled: always, run: () => { host.toggleGrid(); } },
    { id: "snap", title: "Snap", group: "view", enabled: always, run: () => { host.toggleSnap(); } },
    { id: "zoom-in", title: "Zoom in", group: "view", enabled: always, run: () => { host.zoomIn(); } },
    { id: "zoom-out", title: "Zoom out", group: "view", enabled: always, run: () => { host.zoomOut(); } },
    { id: "zoom-reset", title: "Reset zoom", group: "view", enabled: always, run: () => { host.resetZoom(); } },
    { id: "zoom-fit", title: "Zoom to fit", group: "view", enabled: always, run: () => { host.zoomToFit(); } },
    { id: "zoom-selection", title: "Zoom to selection", group: "view", enabled: always, run: () => { host.zoomToSelection(); } },
    tool("tool-select", "Select", "select"),
    tool("tool-hand", "Hand", "hand"),
    tool("tool-line", "Line", "line"),
    tool("tool-arrow", "Arrow", "arrow"),
    tool("tool-frame", "Frame", "frame"),
    tool("tool-rect", "Rectangle", "rect"),
    tool("tool-ellipse", "Ellipse", "ellipse"),
    tool("tool-text", "Text", "text"),
    tool("tool-image", "Image", "image"),
    { id: "preferences", title: "Preferences…", group: "files", enabled: always, run: () => { host.openPreferences(); } },
    ...LAYOUT_PARTS.map((part): Action => ({
      id: `toggle-${part}`,
      title: `Toggle ${PART_NAMES[part].toLowerCase()}`,
      group: "view",
      enabled: always,
      run: () => { host.toggleShown(part); },
    })),
  ];
}
