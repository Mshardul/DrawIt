import { describe, expect, it } from "vitest";
import type { Action, ActionKey } from "./actions.ts";
import {
  clearShortcutOverridePatch,
  conflictMessage,
  differsFromDefault,
  findShortcutConflict,
  keyFromEvent,
  readShortcutDefaults,
  readShortcutOverrides,
  resolveActionKeys,
} from "./shortcut-keys.ts";

const undo: ActionKey = { key: "z", mod: true, shift: false, alt: false };
const redo: ActionKey = { key: "z", mod: true, shift: true, alt: false };

function action(partial: Partial<Action> & Pick<Action, "id" | "title">): Action {
  return {
    group: "editing",
    enabled: () => true,
    run: () => {},
    ...partial,
  };
}

describe("shortcut keys", () => {
  it("resolves shipped default, override chord, cleared null, and default tombstone", () => {
    const defaults = readShortcutDefaults({
      undo,
      redo,
      save: { key: "s", mod: true },
    });
    const overrides = readShortcutOverrides({
      undo: { key: "u", mod: true },
      redo: null,
      save: "default",
      bogus: 1,
    });
    const base = [
      action({ id: "undo", title: "Undo" }),
      action({ id: "redo", title: "Redo" }),
      action({ id: "save", title: "Save", group: "files" }),
      action({ id: "preferences", title: "Preferences…", group: "files" }),
    ];
    const resolved = resolveActionKeys(base, defaults, overrides);
    expect(resolved.find((a) => a.id === "undo")?.key).toEqual({ key: "u", mod: true });
    expect(resolved.find((a) => a.id === "redo")?.key).toBeUndefined();
    expect(resolved.find((a) => a.id === "save")?.key).toEqual({ key: "s", mod: true });
    expect(resolved.find((a) => a.id === "preferences")?.key).toBeUndefined();
  });

  it("finds a conflict by matching chord against another action", () => {
    const actions = [
      action({ id: "undo", title: "Undo", key: undo }),
      action({ id: "redo", title: "Redo", key: redo }),
      action({ id: "save", title: "Save", group: "files", key: { key: "s", mod: true } }),
    ];
    expect(findShortcutConflict(actions, { key: "s", mod: true }, "undo")).toBe("Save");
    expect(findShortcutConflict(actions, { key: "z", mod: true, shift: false }, "undo")).toBeNull();
    expect(findShortcutConflict(actions, { key: "z", mod: true, shift: true }, "undo")).toBe("Redo");
  });

  it("builds a chord from a key event and ignores Escape", () => {
    expect(keyFromEvent({ key: "Escape" })).toBeNull();
    expect(keyFromEvent({ key: "Shift" })).toBeNull();
    expect(keyFromEvent({ key: "s", metaKey: true })).toEqual({ key: "s", mod: true, shift: false, alt: false });
    expect(keyFromEvent({ key: "!", code: "Digit1", shiftKey: true })).toEqual({
      key: "1",
      code: "Digit1",
      mod: false,
      shift: true,
      alt: false,
    });
  });

  it("formats the conflict message with the key label and action title", () => {
    expect(conflictMessage("⌘ K", "Command palette")).toBe(
      "⌘ K is already used by Command palette. Press another key.",
    );
  });

  it("reports when a live key differs from the shipped default", () => {
    expect(differsFromDefault(undefined, undefined)).toBe(false);
    expect(differsFromDefault(undefined, undo)).toBe(true);
    expect(differsFromDefault(undo, undo)).toBe(false);
    expect(differsFromDefault({ key: "u", mod: true }, undo)).toBe(true);
  });

  it("keeps multi-chord defaults until a single override replaces them", () => {
    const defaults = readShortcutDefaults({
      "zoom-in": [
        { key: "=", mod: true, alt: false },
        { key: "+", mod: true, alt: false },
      ],
    });
    const base = [action({ id: "zoom-in", title: "Zoom in", group: "view" })];
    const fromDefault = resolveActionKeys(base, defaults, new Map());
    expect(fromDefault[0]?.key).toEqual([
      { key: "=", mod: true, alt: false },
      { key: "+", mod: true, alt: false },
    ]);
    const overridden = resolveActionKeys(
      base,
      defaults,
      readShortcutOverrides({ "zoom-in": { key: "=", mod: true } }),
    );
    expect(overridden[0]?.key).toEqual({ key: "=", mod: true });
  });

  it("clearShortcutOverridePatch tombstones every override id", () => {
    const overrides = new Map<string, ActionKey | null>([
      ["undo", { key: "u", mod: true }],
      ["redo", null],
    ]);
    expect(clearShortcutOverridePatch(overrides)).toEqual({
      undo: "default",
      redo: "default",
    });
    expect(clearShortcutOverridePatch(new Map())).toEqual({});
  });
});
