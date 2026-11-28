# Shortcuts Reset all Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Preferences Shortcuts footer confirms Reset all in-place and clears every shortcut override (E110 / T-141); defer T-144 to phase 8.

**Architecture:** Extend `openDialog` with replaceable footers (`setFooter`, optional prompt, `link` kind). Preferences owns footer state from the active tab and confirm mode. Shell `clearOverrides` tombsstones every live override id as `"default"` and rebuilds the action table.

**Tech Stack:** TypeScript, Vitest, Playwright, existing preference store / dialog primitives.

**Spec:** `docs/superpowers/specs/2026-11-28-shortcut-reset-all-design.md`

## Global Constraints

- Code never mentions tickets, decisions, or spec sections
- One-line comments only when the why is not obvious
- Test-first: failing test, then code
- Docs describe current state only (no changelog wording)
- No UI framework; match `docs/ui-mockups.html`

## Review Focus

- Confirm open, switch to General: footer must drop confirm and show Done only
- Reset with no overrides: dialog stays open, list unchanged, no prefs write required
- Mid-recording Reset all: recording cancels and badges leave the “…” state
- `setFooter` while focused in body: focus trap still includes new footer buttons
- Escape during confirm: closes Preferences; overrides unchanged

---

### Task 1: Dialog replaceable footer

**Files:**
- Modify: `web/src/app/dialog.ts`
- Modify: `web/src/app/app.css` (`.btn.link`)
- Modify: `web/e2e/dialog.spec.ts`

**Interfaces:**
- Produces: `DialogFooter { prompt?: string; aside?: DialogChoice; choices: DialogChoice[] }`, `DialogControls { setFooter(footer: DialogFooter): void }`, `DialogChoice.kind` includes `"link"`, `prepare?: (sheet, controls) => void`

- [ ] **Step 1: Write failing e2e** `setFooter replaces the footer without closing` — open a dialog, call `setFooter` with a prompt and new choices, assert old buttons gone, prompt text visible, dialog still open; clicking the new primary closes with that label.

- [ ] **Step 2: Run to verify it fails**

Run: `cd web && npx playwright test e2e/dialog.spec.ts -g "setFooter"`
Expected: FAIL (prepare has no controls / setFooter missing)

- [ ] **Step 3: Implement footer types, `paintFooter`, `setFooter`, and `.btn.link`**

`openDialog` paints the initial footer from `aside`/`choices`, passes `{ setFooter }` into `prepare`. `setFooter` replaces `.ft` children (prompt text node, optional aside button, spacer, choice buttons).

- [ ] **Step 4: Run e2e to verify pass**

Run: `cd web && npx playwright test e2e/dialog.spec.ts`
Expected: PASS

---

### Task 2: clearOverrides helper and shell wiring

**Files:**
- Modify: `web/src/app/shortcut-keys.ts`
- Modify: `web/src/app/shortcut-keys.test.ts`
- Modify: `web/src/app/shell.ts`
- Modify: `web/src/app/preferences.ts` (`ShortcutPrefs.clearOverrides`)

**Interfaces:**
- Produces: `clearShortcutOverridePatch(overrides: ReadonlyMap<string, unknown>): Record<string, "default">`
- Produces: `ShortcutPrefs.clearOverrides(): void`

- [ ] **Step 1: Write failing unit test** `clearShortcutOverridePatch tombsstones every override id`

- [ ] **Step 2: Run to verify it fails**

Run: `cd web && npm test -- src/app/shortcut-keys.test.ts`
Expected: FAIL (export missing)

- [ ] **Step 3: Implement `clearShortcutOverridePatch` and wire `clearOverrides` in shell + `ShortcutPrefs`**

Shell: patch from current map keys, `shortcutOverrides = new Map()`, `rebuildActions()`, `preferences.patch` when non-empty.

- [ ] **Step 4: Run unit tests**

Run: `cd web && npm test -- src/app/shortcut-keys.test.ts`
Expected: PASS

---

### Task 3: Preferences footer + Reset all e2e

**Files:**
- Modify: `web/src/app/preferences.ts`
- Modify: `web/e2e/preferences.spec.ts`
- Modify: `docs/tickets.md` (T-141 done; T-144 phase 8; phase 8 goal includes landing screenshots)

**Interfaces:**
- Consumes: Task 1 `setFooter`, Task 2 `clearOverrides`

- [ ] **Step 1: Write failing e2e tests**
  - `Reset all asks in the footer then clears every override`
  - `Cancel leaves overrides as they are`
  - `leaving Shortcuts cancels the Reset all confirm`

- [ ] **Step 2: Run to verify they fail**

Run: `cd web && npx playwright test e2e/preferences.spec.ts -g "Reset all"`
Expected: FAIL (no Reset all control)

- [ ] **Step 3: Implement Preferences footer state machine and shortcuts refresh after clear**

Copy for prompt: `Reset all shortcuts?`. Reset all uses `kind: "link"`.

- [ ] **Step 4: Run preferences + dialog e2e and shortcut unit tests**

Run: `cd web && npm test -- src/app/shortcut-keys.test.ts && npx playwright test e2e/dialog.spec.ts e2e/preferences.spec.ts`
Expected: PASS

- [ ] **Step 5: Update tickets** — T-141 `done` with today’s Updated on; T-144 Phase `8`; phase 8 goal mentions landing-page screenshots.
