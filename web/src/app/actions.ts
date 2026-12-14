import type { AlignMode, Axis } from "../edit/arrange.ts";
import type { StackTo } from "../edit/stacking.ts";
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
type SelectionMenuGroup = "object" | "selection" | "arrange" | "style";

export interface Action {
  id: string;
  title: string;
  group: ActionGroup;
  key?: ActionKey | readonly ActionKey[];
  /** Save still runs while a text field is focused. */
  duringTyping?: boolean;
  /** Stop the browser from taking the key even when the action cannot run. */
  swallow?: boolean;
  menu?: SelectionMenuGroup;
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
  selection: SelectionHost;
}

export interface SelectionHost {
  canDelete(): boolean;
  delete(): void;
  canDuplicate(): boolean;
  duplicate(): void;
  canLock(): boolean;
  lock(): void;
  canSelectInside(): boolean;
  selectInside(): void;
  canSelectAll(): boolean;
  selectAll(): void;
  canAlign(mode: AlignMode): boolean;
  align(mode: AlignMode): void;
  canDistribute(axis: Axis): boolean;
  distribute(axis: Axis): void;
  canStack(to: StackTo): boolean;
  stack(to: StackTo): void;
  canCopyStyle(): boolean;
  copyStyle(): void;
  canPasteStyle(): boolean;
  pasteStyle(): void;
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
    if (typing && !action.duringTyping) return false;
    if (!action.enabled()) {
      if (action.swallow) event.preventDefault?.();
      return false;
    }
    event.preventDefault?.();
    action.run();
    return true;
  }
  return false;
}

const always = (): boolean => true;

const ALIGN: { id: string; title: string; mode: AlignMode }[] = [
  { id: "align-left", title: "Align left", mode: "left" },
  { id: "align-centre", title: "Align centre", mode: "centre" },
  { id: "align-right", title: "Align right", mode: "right" },
  { id: "align-top", title: "Align top", mode: "top" },
  { id: "align-middle", title: "Align middle", mode: "middle" },
  { id: "align-bottom", title: "Align bottom", mode: "bottom" },
];

const DISTRIBUTE: { id: string; title: string; axis: Axis }[] = [
  { id: "distribute-horizontal", title: "Distribute horizontally", axis: "horizontal" },
  { id: "distribute-vertical", title: "Distribute vertically", axis: "vertical" },
];

function selectionActions(host: ActionHost): Action[] {
  const s = host.selection;
  const item = (menu: SelectionMenuGroup, id: string, title: string, enabled: () => boolean, run: () => void, swallow = false): Action => ({
    id, title, group: "editing", menu, swallow, enabled, run,
  });
  return [
    item("object", "delete", "Delete", () => s.canDelete(), () => { s.delete(); }),
    item("object", "duplicate", "Duplicate", () => s.canDuplicate(), () => { s.duplicate(); }, true),
    item("object", "lock", "Lock", () => s.canLock(), () => { s.lock(); }, true),
    item("selection", "select-inside", "Select inside", () => s.canSelectInside(), () => { s.selectInside(); }, true),
    item("selection", "select-all", "Select all", () => s.canSelectAll(), () => { s.selectAll(); }, true),
    ...ALIGN.map(({ id, title, mode }) => item("arrange", id, title, () => s.canAlign(mode), () => { s.align(mode); })),
    ...DISTRIBUTE.map(({ id, title, axis }) => item("arrange", id, title, () => s.canDistribute(axis), () => { s.distribute(axis); })),
    item("arrange", "bring-to-front", "Bring to front", () => s.canStack("front"), () => { s.stack("front"); }),
    item("arrange", "send-to-back", "Send to back", () => s.canStack("back"), () => { s.stack("back"); }),
    item("style", "copy-style", "Copy style", () => s.canCopyStyle(), () => { s.copyStyle(); }),
    item("style", "paste-style", "Paste style", () => s.canPasteStyle(), () => { s.pasteStyle(); }),
  ];
}

export function editorActions(host: ActionHost): Action[] {
  const tool = (id: string, title: string, value: Tool): Action => ({
    id, title, group: "tools", enabled: always, run: () => { host.setTool(value); },
  });
  return [
    { id: "save", title: "Save", group: "files", duringTyping: true, enabled: always, run: () => { host.save(); } },
    { id: "undo", title: "Undo", group: "editing", enabled: () => host.canEdit(), run: () => { host.undo(); } },
    { id: "redo", title: "Redo", group: "editing", enabled: () => host.canEdit(), run: () => { host.redo(); } },
    ...selectionActions(host),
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
