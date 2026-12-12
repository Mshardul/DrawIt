import { describe, expect, it } from "vitest";
import { dispatchKey, editorActions, type ActionHost, type KeyPress, type SelectionHost } from "./actions.ts";
import { resolveActionKeys, shortcutDefaults } from "./shortcut-keys.ts";

function host(over: Partial<ActionHost> = {}): ActionHost & { ran: string[] } {
  const ran: string[] = [];
  const call = (name: string) => () => { ran.push(name); };
  return {
    ran,
    save: call("save"),
    undo: call("undo"),
    redo: call("redo"),
    toggleGrid: call("grid"),
    toggleSnap: call("snap"),
    zoomIn: call("zoom-in"),
    zoomOut: call("zoom-out"),
    resetZoom: call("zoom-reset"),
    zoomToFit: call("zoom-fit"),
    zoomToSelection: call("zoom-selection"),
    setTool: (tool: string) => { ran.push(tool); },
    canEdit: () => true,
    openPreferences: call("preferences"),
    toggleShown: (part: string) => { ran.push(`toggle ${part}`); },
    selection: selectionHost(),
    ...over,
  };
}

function selectionHost(): SelectionHost {
  const noop = (): void => {};
  const no = (): boolean => false;
  return {
    canDelete: no, delete: noop, canDuplicate: no, duplicate: noop, canLock: no, lock: noop,
    canSelectInside: no, selectInside: noop, canSelectAll: no, selectAll: noop,
    canAlign: no, align: noop, canDistribute: no, distribute: noop, canStack: no, stack: noop,
    canCopyStyle: no, copyStyle: noop, canPasteStyle: no, pasteStyle: noop,
  };
}

describe("editor actions", () => {
  it("names save, undo, redo, grid, snap and zoom", () => {
    expect(editorActions(host()).map((action) => action.id)).toEqual([
      "save", "undo", "redo",
      "delete", "duplicate", "lock", "select-inside", "select-all",
      "align-left", "align-centre", "align-right", "align-top", "align-middle", "align-bottom",
      "distribute-horizontal", "distribute-vertical", "bring-to-front", "send-to-back", "copy-style", "paste-style",
      "grid", "snap", "zoom-in", "zoom-out", "zoom-reset", "zoom-fit", "zoom-selection",
      "tool-select", "tool-hand", "tool-line", "tool-arrow", "tool-frame", "tool-rect", "tool-ellipse", "tool-text", "tool-image", "preferences",
      "toggle-library", "toggle-properties", "toggle-toolbar", "toggle-status",
    ]);
    expect(editorActions(host()).map((action) => action.title)).toEqual([
      "Save", "Undo", "Redo",
      "Delete", "Duplicate", "Lock", "Select inside", "Select all",
      "Align left", "Align centre", "Align right", "Align top", "Align middle", "Align bottom",
      "Distribute horizontally", "Distribute vertically", "Bring to front", "Send to back", "Copy style", "Paste style",
      "Grid", "Snap", "Zoom in", "Zoom out", "Reset zoom", "Zoom to fit", "Zoom to selection",
      "Select", "Hand", "Line", "Arrow", "Frame", "Rectangle", "Ellipse", "Text", "Image", "Preferences…",
      "Toggle library panel", "Toggle properties panel", "Toggle toolbar", "Toggle status pill",
    ]);
    expect(editorActions(host()).map((action) => action.group)).toEqual([
      "files", "editing", "editing",
      "editing", "editing", "editing", "editing", "editing",
      "editing", "editing", "editing", "editing", "editing", "editing",
      "editing", "editing", "editing", "editing", "editing", "editing",
      "view", "view", "view", "view", "view", "view", "view",
      "tools", "tools", "tools", "tools", "tools", "tools", "tools", "tools", "tools", "files",
      "view", "view", "view", "view",
    ]);
  });

  it("registers behaviour without keys; shipped defaults supply them", () => {
    const target = host({ canEdit: () => false });
    const bare = editorActions(target);
    expect(bare.every((action) => action.key === undefined)).toBe(true);
    const preferences = bare.find((action) => action.id === "preferences");
    expect(preferences?.enabled()).toBe(true);
    preferences?.run();
    expect(target.ran).toEqual(["preferences"]);
  });

  it("toggles each panel, the toolbar and the status pill from a key-less action", () => {
    const target = host({ canEdit: () => false });
    const toggles = editorActions(target).filter((action) => action.id.startsWith("toggle-"));
    for (const action of toggles) {
      expect(action.key).toBeUndefined();
      expect(action.enabled()).toBe(true);
      action.run();
    }
    expect(target.ran).toEqual(["toggle library", "toggle properties", "toggle toolbar", "toggle status"]);
  });

  it("runs the action whose key matches after resolving shipped defaults", () => {
    const target = host();
    const actions = resolveActionKeys(editorActions(target), shortcutDefaults, new Map());
    const run = (event: KeyPress) => {
      target.ran.length = 0;
      dispatchKey(actions, event);
      return target.ran;
    };
    expect(run({ key: "s", metaKey: true })).toEqual(["save"]);
    expect(run({ key: "z", ctrlKey: true })).toEqual(["undo"]);
    expect(run({ key: "z", metaKey: true, shiftKey: true })).toEqual(["redo"]);
    expect(run({ key: "g" })).toEqual(["grid"]);
    expect(run({ key: "G", shiftKey: true })).toEqual(["snap"]);
    expect(run({ key: "=", metaKey: true })).toEqual(["zoom-in"]);
    expect(run({ key: "+", ctrlKey: true, shiftKey: true })).toEqual(["zoom-in"]);
    expect(run({ key: "-", metaKey: true })).toEqual(["zoom-out"]);
    expect(run({ key: "0", ctrlKey: true })).toEqual(["zoom-reset"]);
    expect(run({ key: "!", code: "Digit1", shiftKey: true })).toEqual(["zoom-fit"]);
    expect(run({ key: "@", code: "Digit2", shiftKey: true })).toEqual(["zoom-selection"]);
    expect(run({ key: "v" })).toEqual(["select"]);
    expect(run({ key: "h" })).toEqual(["hand"]);
    expect(run({ key: "l" })).toEqual(["line"]);
    expect(run({ key: "a" })).toEqual(["arrow"]);
    expect(run({ key: "f" })).toEqual(["frame"]);
    expect(run({ key: "r" })).toEqual(["rect"]);
    expect(run({ key: "o" })).toEqual(["ellipse"]);
    expect(run({ key: "t" })).toEqual(["text"]);
    expect(run({ key: "i" })).toEqual(["image"]);
    expect(run({ key: "v", metaKey: true })).toEqual([]);
  });

  it("does not run undo or redo when there is nothing to edit, and still saves from a field", () => {
    const target = host({ canEdit: () => false });
    const actions = resolveActionKeys(editorActions(target), shortcutDefaults, new Map());
    let prevented = false;
    const event = { key: "z", metaKey: true, preventDefault: () => { prevented = true; } };
    expect(dispatchKey(actions, event)).toBe(false);
    expect(prevented).toBe(false);
    expect(target.ran).toEqual([]);
    dispatchKey(actions, { key: "s", ctrlKey: true }, true);
    expect(target.ran).toEqual(["save"]);
    target.ran.length = 0;
    dispatchKey(actions, { key: "g" }, true);
    expect(target.ran).toEqual([]);
  });
});
