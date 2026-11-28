# Shortcut rebinding: record, conflict, reset and clear

**Status:** approved  
**Ticket:** T-140

## Intent

Authors rebind action keys from the Preferences Shortcuts tab. Factory defaults live in a shipped config file; the preferences file stores only overrides. The live action table always reflects defaults plus overrides so the key dispatcher, Shortcuts tab and tooltips stay aligned.

## Why

E71 keeps one action table. E72 and E109 require recording, conflict refusal, Clear and per-row Reset. A33 needs defaults outside the preferences file when that file cannot be read. Defaults as TypeScript on each action were rejected so factory chords are data and Reset has a clear source.

## Goals

- Shipped defaults file maps action id → chord (or chord list); omit id for no factory key
- Preferences `shortcuts` namespace holds only author changes
- Code registers behaviour; keys come from resolve(defaults, overrides)
- Record: Escape cancels; conflict refused naming the other action
- Clear → no key, action still listed; Reset → shipped default for that id
- Dispatcher reads the resolved table as soon as an override is written
- Arrow nudge keys stay out of the action table (E94)

## Non-goals

- Reset all (T-141)
- Keyboard and gestures dialog (E99)
- Command palette
- Editing the defaults file from the UI

## Approaches

1. **Shipped defaults JSON + prefs overrides + pure resolve** — Chosen.
2. Defaults as TypeScript on each action — Rejected; Reset and A33 need a non-code source.
3. Seed defaults into the preferences file on first run — Rejected; A33 loses factory keys when prefs are unreadable.

## Design

### Layers

| Layer | Store | Content |
| ----- | ----- | ------- |
| Defaults | `web/src/app/shortcut-defaults.json` | Factory chords by action id |
| Overrides | Preferences `shortcuts` | Author changes only |
| Behaviour | `editorActions` | id, title, group, enabled, run |

### Override values

Prefs merge cannot delete keys, so each id in `shortcuts` is one of:

- chord object — custom key
- `null` — cleared (no key)
- `"default"` — tombstone: treat as missing (Reset after an override)

Missing id and `"default"` both resolve to the shipped default.

### Resolve

`resolveActionKeys(actions, defaults, overrides)` returns new `Action[]` with `key` from override chord, else unset when cleared, else shipped default, else unset. A recorded override is always a single chord, even if the default was a list.

### Conflict and recording

`findShortcutConflict(actions, chord, exceptId)` returns the other action’s title, or `null`.  
`keyFromEvent(event)` builds an `ActionKey`. Click the row badge to record; Escape cancels without closing Preferences; the keydown is consumed so `dispatchKey` does not run. Conflict copy: `{label} is already used by {title}. Press another key.` with `.k.bad` on the badge and `.err` under the row.

### UI controls

- **Clear** when the row has a key.
- **Reset** when the effective key differs from the shipped default (custom chord or cleared-while-default-exists).
- Cleared → “Not set”; action stays in the list and palette.

### Shell

Load defaults once. Keep an overrides map from prefs. Rebuild the live `actions` list on each change; `dispatchKey` and Preferences both use that list. Writes go through `preferenceStore.patch({ shortcuts: { [id]: value } })`.

## Left to the builder

Exact helper file split, CSS for `.reset` / `.k.bad`, and whether e2e covers record/conflict in addition to unit tests.
