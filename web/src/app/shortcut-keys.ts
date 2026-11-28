import {
  chordsOf,
  keyMatches,
  type Action,
  type ActionKey,
  type KeyPress,
} from "./actions.ts";
import defaultsJson from "./shortcut-defaults.json" with { type: "json" };

export type ShortcutOverride = ActionKey | null | "default";

export type ShortcutDefaults = ReadonlyMap<string, ActionKey | readonly ActionKey[]>;

const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta", "AltGraph"]);

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function readChord(value: unknown): ActionKey | undefined {
  const record = asRecord(value);
  if (typeof record["key"] !== "string" || record["key"] === "") return undefined;
  const chord: ActionKey = { key: record["key"] };
  if (typeof record["code"] === "string") chord.code = record["code"];
  if (typeof record["mod"] === "boolean") chord.mod = record["mod"];
  if (typeof record["shift"] === "boolean") chord.shift = record["shift"];
  if (typeof record["alt"] === "boolean") chord.alt = record["alt"];
  return chord;
}

function readDefaultEntry(value: unknown): ActionKey | readonly ActionKey[] | undefined {
  if (Array.isArray(value)) {
    const chords = value.map(readChord).filter((chord): chord is ActionKey => chord !== undefined);
    return chords.length === 0 ? undefined : chords;
  }
  return readChord(value);
}

/** Factory chords from the shipped defaults file (or a test double). */
export function readShortcutDefaults(raw: unknown = defaultsJson): ShortcutDefaults {
  const map = new Map<string, ActionKey | readonly ActionKey[]>();
  for (const [id, value] of Object.entries(asRecord(raw))) {
    const entry = readDefaultEntry(value);
    if (entry !== undefined) map.set(id, entry);
  }
  return map;
}

/** Author overrides from preferences. `"default"` tombstones are omitted (use shipped default). */
export function readShortcutOverrides(raw: unknown): Map<string, ActionKey | null> {
  const map = new Map<string, ActionKey | null>();
  for (const [id, value] of Object.entries(asRecord(raw))) {
    if (value === "default") continue;
    const chord = value === null ? null : readChord(value);
    if (chord !== undefined) map.set(id, chord);
  }
  return map;
}

function withoutKey(action: Action): Action {
  const copy = { ...action };
  delete copy.key;
  return copy;
}

/** Applies defaults and overrides onto behaviour-only actions. */
export function resolveActionKeys(
  actions: readonly Action[],
  defaults: ShortcutDefaults,
  overrides: ReadonlyMap<string, ActionKey | null>,
): Action[] {
  return actions.map((action) => {
    const key = overrides.has(action.id) ? overrides.get(action.id) : defaults.get(action.id);
    if (key === null || key === undefined) return withoutKey(action);
    return { ...action, key };
  });
}

function pressFromChord(chord: ActionKey): KeyPress {
  return {
    key: chord.key,
    code: chord.code,
    metaKey: Boolean(chord.mod),
    shiftKey: Boolean(chord.shift),
    altKey: Boolean(chord.alt),
  };
}

/** Title of another action that already holds this chord, if any. */
export function findShortcutConflict(
  actions: readonly Action[],
  chord: ActionKey,
  exceptId: string,
): string | null {
  const press = pressFromChord(chord);
  for (const action of actions) {
    if (action.id === exceptId) continue;
    if (chordsOf(action).some((held) => keyMatches(held, press))) return action.title;
  }
  return null;
}

/** A chord from a keydown, or null when recording should ignore the event. */
export function keyFromEvent(event: KeyPress): ActionKey | null {
  if (event.key === "Escape" || MODIFIER_KEYS.has(event.key)) return null;
  const mod = Boolean(event.metaKey || event.ctrlKey);
  const shift = Boolean(event.shiftKey);
  const alt = Boolean(event.altKey);
  const digit = event.code?.match(/^Digit([0-9])$/)?.[1];
  if (digit !== undefined) return { key: digit, code: event.code, mod, shift, alt };
  if (event.key.length === 0) return null;
  return { key: event.key.length === 1 ? event.key.toLowerCase() : event.key, mod, shift, alt };
}

export function conflictMessage(label: string, title: string): string {
  return `${label} is already used by ${title}. Press another key.`;
}

/** True when the live key is not the shipped default (custom, cleared, or multi-chord changed). */
export function differsFromDefault(
  key: Action["key"],
  shipped: ActionKey | readonly ActionKey[] | undefined,
): boolean {
  if (shipped === undefined) return key !== undefined;
  if (key === undefined) return true;
  return JSON.stringify(key) !== JSON.stringify(shipped);
}

/** Prefs patch that tombstones every current override so factory keys return. */
export function clearShortcutOverridePatch(
  overrides: ReadonlyMap<string, ActionKey | null>,
): Record<string, "default"> {
  return Object.fromEntries([...overrides.keys()].map((id) => [id, "default" as const]));
}

export const shortcutDefaults = readShortcutDefaults();
