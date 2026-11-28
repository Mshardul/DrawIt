# Shortcut Rebinding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Record, conflict-check, Clear and per-row Reset for shortcuts, with factory keys in a shipped JSON file and author overrides in preferences.

**Architecture:** `shortcut-defaults.json` holds factory chords. Preferences `shortcuts` holds chord / `null` / `"default"`. Pure helpers read, resolve and detect conflicts. `editorActions` drops inline keys; the shell keeps a live resolved `Action[]` for the dispatcher and Preferences. The Shortcuts tab records on the badge and writes overrides through the preference store.

**Tech Stack:** TypeScript, Vitest, Playwright, existing Preferences dialog and `preferenceStore`.

**Spec:** `docs/superpowers/specs/2026-11-28-shortcut-rebinding-design.md`

## Global Constraints

- Code never mentions tickets, decisions, spec sections or project status (CLAUDE.md)
- Test-first: failing test, then code
- Conflict copy: `{label} is already used by {title}. Press another key.`
- Not set label unchanged: `Not set`
- Docs describe current state only; mark T-140 `done` when tests pass
- No Reset all (T-141)

## Review Focus

- Prefs merge cannot delete keys: Reset persists `"default"`, not omission alone
- `null` (cleared) and `"default"` (reset tombstone) must not resolve the same way when a shipped default exists
- Multi-chord defaults (zoom-in) still dispatch on every listed chord until overridden by a single recorded chord
- Recording Escape must not close Preferences
- While recording, the key must not also fire `dispatchKey`

---

### Task 1: Defaults file, overrides reader, resolve and conflict

**Files:**
- Create: `web/src/app/shortcut-defaults.json`
- Create: `web/src/app/shortcut-keys.ts`
- Create: `web/src/app/shortcut-keys.test.ts`
- Modify: `web/src/app/actions.ts` (export `chordsOf` / `keyMatches` if needed by conflict, or keep matching private and duplicate minimally in shortcut-keys — prefer exporting `chordsOf` and a shared `chordMatches(a, b)` / reuse `keyMatches` via a press built from a chord)

**Interfaces:**
- Consumes: `Action`, `ActionKey`, `KeyPress` from `actions.ts`
- Produces:
  - `ShortcutOverride = ActionKey | null | "default"`
  - `readShortcutDefaults(raw: unknown): ReadonlyMap<string, ActionKey | readonly ActionKey[]>`
  - `readShortcutOverrides(raw: unknown): Map<string, ActionKey | null>` (`"default"` and unknown shapes omitted as missing)
  - `resolveActionKeys(actions, defaults, overrides): Action[]`
  - `findShortcutConflict(actions, chord, exceptId): string | null` (other action’s title)
  - `keyFromEvent(event: KeyPress): ActionKey | null` (null for Escape / bare modifier)
  - `conflictMessage(label: string, title: string): string`
  - JSON import of defaults (move current `editorActions` chords into the file, including zoom-in’s two chords)

- [ ] **Step 1: Write failing tests** in `shortcut-keys.test.ts`

```typescript
it("resolves shipped default, override chord, cleared null, and default tombstone", () => { /* … */ });
it("finds a conflict by matching chord against another action", () => { /* … */ });
it("builds a chord from a key event and ignores Escape", () => { /* … */ });
it("formats the conflict message with the key label and action title", () => { /* … */ });
```

- [ ] **Step 2: Run tests — expect FAIL** (module / exports missing)

Run: `cd web && npm test -- src/app/shortcut-keys.test.ts`

- [ ] **Step 3: Implement defaults JSON + `shortcut-keys.ts`**

Populate JSON from today’s `editorActions` keys. Implement the interfaces above.

- [ ] **Step 4: Run tests — expect PASS**

Run: `cd web && npm test -- src/app/shortcut-keys.test.ts`

- [ ] **Step 5: Commit** (only if the user asked for commits)

---

### Task 2: editorActions without inline keys; shell resolves live list

**Files:**
- Modify: `web/src/app/actions.ts`
- Modify: `web/src/app/actions.test.ts`
- Modify: `web/src/app/shell.ts`
- Modify: `web/src/app/shortcut-list.test.ts` if samples assume keys on raw `editorActions`

**Interfaces:**
- Consumes: `readShortcutDefaults`, `readShortcutOverrides`, `resolveActionKeys` from Task 1; defaults JSON
- Produces: `editorActions(host)` with no `key` fields; shell exports live resolved `actions` used by `dispatchKey` and Preferences

- [ ] **Step 1: Write failing test** — `editorActions` entries have no keys; resolving with the shipped defaults restores today’s dispatch behaviour

- [ ] **Step 2: Run — expect FAIL**

Run: `cd web && npm test -- src/app/actions.test.ts src/app/shortcut-keys.test.ts`

- [ ] **Step 3: Strip keys from `editorActions`; shell loads defaults, reads overrides from prefs, rebuilds `actions` on patch, passes resolved list to Preferences**

`dispatchKey` must close over a mutable holder (`let actions = …` / `getActions()`) so rebuilds apply immediately.

- [ ] **Step 4: Run — expect PASS**

Run: `cd web && npm test -- src/app/actions.test.ts src/app/shortcut-keys.test.ts src/app/shortcut-list.test.ts`

- [ ] **Step 5: Commit** (only if asked)

---

### Task 3: Shortcuts UI — record, conflict, Reset, Clear

**Files:**
- Modify: `web/src/app/preferences.ts`
- Modify: `web/src/app/app.css`
- Modify: `web/e2e/preferences.spec.ts`
- Modify: `docs/decisions.md` (add decision: factory shortcuts in shipped JSON)
- Modify: `docs/tickets.md` (T-140 → `done`, Updated on today)

**Interfaces:**
- Consumes: Task 1 helpers; `PreferenceStore`; live actions + callbacks:
  - `openPreferences(..., shortcuts: { defaults; overrides(); setOverride(id, value: ShortcutOverride); actions() })` or equivalent narrow ports so the panel can resolve, patch and refresh
- Produces: row badge recording; Reset / Clear; conflict err row

- [ ] **Step 1: Write failing e2e (and unit if pure UI helpers appear)**

```typescript
test("recording a free key writes an override and updates the badge", async ({ page }) => { /* … */ });
test("a conflicting key shows the named-action message and does not write", async ({ page }) => { /* … */ });
test("Clear then Reset restore Not set and the shipped default", async ({ page }) => { /* … */ });
```

- [ ] **Step 2: Run e2e — expect FAIL**

Run: `cd web && npx playwright test e2e/preferences.spec.ts -g "recording|conflicting|Clear then Reset"`

- [ ] **Step 3: Wire Shortcuts rows** — badge button, Reset/Clear per design, Escape cancels recording without dismissing dialog, consume keydown while recording, patch store, refresh list from live actions

Port mockup styles: `.prefs .kr .reset`, `.prefs .kr .k.bad`, `.err.pad-xs` under the conflicting row.

- [ ] **Step 4: Run unit + e2e — expect PASS; mark T-140 done; add decisions row**

Run: `cd web && npm test -- src/app/shortcut-keys.test.ts src/app/actions.test.ts src/app/shortcut-list.test.ts && npx playwright test e2e/preferences.spec.ts`

- [ ] **Step 5: Commit** (only if asked)

---

## Self-review

- Spec coverage: defaults file, overrides, resolve, conflict, record/Escape, Clear, Reset, live dispatcher — Tasks 1–3
- Reset tombstone and cleared null covered in Task 1 tests
- Multi-chord default covered by shipping zoom-in array and actions dispatch tests after resolve
- Recording vs dialog Escape and dispatch suppression covered in Task 3 e2e / UI handler
