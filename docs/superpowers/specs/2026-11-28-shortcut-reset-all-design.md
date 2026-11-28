# Shortcuts: Reset all

**Status:** approved  
**Ticket:** T-141

## Intent

From the Preferences Shortcuts footer, Reset all asks for confirmation in that same footer, then clears every shortcut override so actions return to factory keys.

## Why

E110 puts the confirm in the dialog footer (Reset and Cancel), not a second dialog. T-140 already writes per-id overrides; Reset all must clear them all at once and refresh the live action table the way a per-row Reset does.

## Goals

- Shortcuts tab footer shows Reset all (link) and Done
- Reset all replaces the footer with “Reset all shortcuts?”, Cancel, and Reset
- Reset tombsstones every current override as `"default"`, empties the in-memory map, rebuilds actions, and restores the normal Shortcuts footer
- Cancel restores the normal Shortcuts footer and leaves overrides unchanged
- Leaving the Shortcuts tab cancels an open confirm
- General tab footer is Done only

## Non-goals

- A second confirmation dialog
- Undo after Reset all
- Hiding Reset all when there are no overrides
- T-144 landing screenshots (moved to phase 8)

## Approaches

1. **Live dialog footer + clearOverrides** — Chosen. `openDialog` gains `setFooter` so Preferences can swap the footer without closing; shell clears overrides the same way per-row Reset uses `"default"`.
2. **Second dialog over Preferences** — Rejected by E110.
3. **Replace the whole Preferences dialog** — Rejected; focus and tab state would reset for a footer-only change.

## Design

### Dialog

`DialogChoice.kind` accepts `"link"`. Footer paint takes `{ prompt?, aside?, choices }`. `prepare(sheet, { setFooter })` can replace the footer while the dialog stays open. Buttons with `commit` that return false keep the dialog open (unchanged).

### Preferences

Tab changes drive the footer. Shortcuts idle: Reset all + Done. Confirm: prompt + Cancel + Reset. General: Done. Reset all’s `commit` returns false and enters confirm. Reset calls `clearOverrides`, refreshes the shortcuts list (and cancels recording), then returns to idle. Cancel returns to idle.

### Shell

`clearOverrides()` builds a patch of `"default"` for every id currently in the override map, clears the map, rebuilds actions, and patches preferences when the patch is non-empty.

## Left to the builder

E2e coverage shape; CSS for `.btn.link` aligned with the mockup.
