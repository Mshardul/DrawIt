import "./preferences.css";
import { openDialog, type DialogControls, type DialogFooter } from "./dialog.ts";
import type { Action } from "./actions.ts";
import type { SavingPrefs } from "./autosave.ts";
import { keyLabel } from "./key-label.ts";
import { LAYOUT_PARTS, PART_NAMES, type Layout } from "./layout.ts";
import type { PreferenceStore } from "./preference-store.ts";
import type { StartupPrefs } from "./session.ts";
import {
  conflictMessage,
  differsFromDefault,
  findShortcutConflict,
  keyFromEvent,
  type ShortcutDefaults,
  type ShortcutOverride,
} from "./shortcut-keys.ts";
import { filterShortcutList, NOT_SET, shortcutList } from "./shortcut-list.ts";
import {
  GRID_SIZE_MAX,
  GRID_SIZE_MIN,
  parseGridSize,
  type CanvasPrefs,
} from "./status.ts";

export interface ShortcutPrefs {
  actions(): readonly Action[];
  defaults: ShortcutDefaults;
  setOverride(id: string, value: ShortcutOverride): void;
  clearOverrides(): void;
  mac: boolean;
}

const UNSAVED = "Preferences can't be saved. Changes last until DrawIt closes.";

const TABS = ["General", "Shortcuts"] as const;

type Tab = (typeof TABS)[number];

let opened = 0;

function build(
  layout: Layout,
  canvas: CanvasPrefs,
  saving: SavingPrefs,
  startup: StartupPrefs,
  shortcuts: ShortcutPrefs,
): {
  element: HTMLElement;
  panels: HTMLElement;
  onTab: (listener: (tab: Tab) => void) => void;
  refreshShortcuts: () => void;
} {
  opened += 1;
  const prefix = `prefs-${String(opened)}`;
  const list = document.createElement("div");
  list.className = "preferences-nav";
  list.setAttribute("role", "tablist");
  list.setAttribute("aria-orientation", "vertical");
  const body = document.createElement("div");
  body.className = "preferences-content";
  const tabs = new Map<Tab, HTMLButtonElement>();
  const panels = new Map<Tab, HTMLElement>();
  const tabListeners = new Set<(tab: Tab) => void>();
  let active: Tab = "General";
  let refreshShortcuts = (): void => {};

  const select = (name: Tab, focus: boolean): void => {
    for (const tab of TABS) {
      const on = tab === name;
      const button = tabs.get(tab);
      const panel = panels.get(tab);
      if (!button || !panel) continue;
      button.setAttribute("aria-selected", String(on));
      button.tabIndex = on ? 0 : -1;
      panel.hidden = !on;
      if (on && focus) button.focus();
    }
    if (active === name) return;
    active = name;
    body.scrollTop = 0;
    for (const listener of tabListeners) listener(name);
  };

  for (const name of TABS) {
    const button = document.createElement("button");
    button.type = "button";
    button.id = `${prefix}-tab-${name}`;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", `${prefix}-panel-${name}`);
    button.textContent = name;
    button.addEventListener("click", () => { select(name, false); });
    button.addEventListener("keydown", (event) => {
      const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
      if (step === 0) return;
      event.preventDefault();
      const next = TABS[(TABS.indexOf(name) + step + TABS.length) % TABS.length];
      if (next) select(next, true);
    });
    tabs.set(name, button);
    const panel = document.createElement("div");
    panel.id = `${prefix}-panel-${name}`;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", button.id);
    if (name === "General") {
      panel.append(
        interfaceSection(layout),
        canvasSection(canvas, prefix),
        savingSection(saving),
        startupSection(startup, prefix),
      );
    } else {
      const shortcutsUi = shortcutsSection(shortcuts);
      panel.append(shortcutsUi.element);
      refreshShortcuts = shortcutsUi.refresh;
    }
    panels.set(name, panel);
    list.append(button);
    body.append(panel);
  }
  select("General", false);

  const wrap = document.createElement("div");
  wrap.className = "preferences-layout";
  wrap.append(list, body);
  return {
    element: wrap,
    panels: body,
    onTab(listener) { tabListeners.add(listener); },
    refreshShortcuts: () => { refreshShortcuts(); },
  };
}

function interfaceSection(layout: Layout): HTMLElement {
  const section = document.createElement("section");
  const heading = document.createElement("h3");
  heading.textContent = "Interface";
  section.append(heading);
  for (const part of LAYOUT_PARTS) {
    section.append(checkRow(PART_NAMES[part], layout.shown(part), (on) => { layout.setShown(part, on); }));
  }
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "btn";
  reset.textContent = "Reset layout";
  reset.addEventListener("click", () => { layout.reset(); });
  const note = document.createElement("span");
  note.className = "preferences-note";
  note.textContent = "Panel widths and toolbar position";
  const row = document.createElement("div");
  row.className = "preferences-row";
  row.append(reset, note);
  section.append(row);
  return section;
}

function checkRow(label: string, checked: boolean, onChange: (on: boolean) => void): HTMLElement {
  const box = document.createElement("input");
  box.type = "checkbox";
  box.checked = checked;
  box.addEventListener("change", () => { onChange(box.checked); });
  const row = document.createElement("label");
  row.className = "preferences-row";
  row.append(box, label);
  return row;
}

function radioRows<T extends string>(
  group: string,
  current: T,
  choices: ReadonlyArray<readonly [T, string]>,
  onChange: (value: T) => void,
): HTMLElement[] {
  return choices.map(([value, text]) => {
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = group;
    radio.value = value;
    radio.checked = current === value;
    radio.addEventListener("change", () => { onChange(value); });
    const row = document.createElement("label");
    row.className = "preferences-row";
    row.append(radio, text);
    return row;
  });
}

function canvasSection(canvas: CanvasPrefs, prefix: string): HTMLElement {
  const section = document.createElement("section");
  const heading = document.createElement("h3");
  heading.textContent = "Canvas";
  const grid = canvas.grid();
  section.append(
    heading,
    checkRow("Show grid", grid.show, (show) => { canvas.setGrid({ show }); }),
    checkRow("Snap to grid", grid.snap, (snap) => { canvas.setGrid({ snap }); }),
  );

  const size = document.createElement("input");
  size.type = "number";
  size.className = "f preferences-grid-size";
  size.min = String(GRID_SIZE_MIN);
  size.max = String(GRID_SIZE_MAX);
  size.step = "1";
  size.value = String(grid.size);
  size.setAttribute("aria-label", "Grid size");
  size.addEventListener("change", () => {
    const next = parseGridSize(Number(size.value));
    size.value = String(next ?? canvas.grid().size);
    if (next !== null) canvas.setGrid({ size: next });
  });
  const unit = document.createElement("span");
  unit.className = "preferences-note";
  unit.textContent = "px";
  const sizeRow = document.createElement("label");
  sizeRow.className = "preferences-row";
  sizeRow.append("Grid size", size, unit);

  const wheelLabel = document.createElement("div");
  wheelLabel.className = "preferences-note preferences-wheel-label";
  wheelLabel.textContent = "Mouse wheel";
  section.append(
    sizeRow,
    wheelLabel,
    ...radioRows(`${prefix}-wheel`, canvas.wheel(), [
      ["pan", "Pans the view; Ctrl+wheel zooms"],
      ["zoom", "Zooms the view; Ctrl+wheel pans"],
    ], (mode) => { canvas.setWheel(mode); }),
  );
  return section;
}

function savingSection(saving: SavingPrefs): HTMLElement {
  const section = document.createElement("section");
  const heading = document.createElement("h3");
  heading.textContent = "Saving";
  const current = saving.autosave();
  section.append(
    heading,
    checkRow("Autosave in the library", current.library, (library) => { saving.setAutosave({ library }); }),
    checkRow("Autosave in opened folders", current.opened, (opened) => { saving.setAutosave({ opened }); }),
  );
  return section;
}

function startupSection(startup: StartupPrefs, prefix: string): HTMLElement {
  const section = document.createElement("section");
  const heading = document.createElement("h3");
  heading.textContent = "Startup";
  section.append(
    heading,
    ...radioRows(`${prefix}-launch`, startup.open(), [
      ["last", "Reopen the last project or folder"],
      ["start", "Show the start screen"],
    ], (open) => { startup.setOpen(open); }),
  );
  return section;
}

function shortcutsSection(shortcuts: ShortcutPrefs): { element: HTMLElement; refresh: () => void } {
  const section = document.createElement("div");
  const search = document.createElement("input");
  search.type = "search";
  search.className = "f";
  search.placeholder = "Search actions or keys";
  search.setAttribute("aria-label", "Search actions or keys");
  const list = document.createElement("div");
  let recordingId: string | null = null;
  let conflict: { id: string; label: string; title: string } | null = null;

  const focusBadge = (id: string): void => {
    const target = list.querySelector<HTMLElement>(`[data-shortcut-id="${CSS.escape(id)}"]`) ?? search;
    target.focus();
  };

  const paint = (): void => {
    const actions = shortcuts.actions();
    const groups = filterShortcutList(shortcutList(actions, shortcuts.mac), search.value);
    list.replaceChildren();
    for (const group of groups) {
      const heading = document.createElement("h3");
      heading.textContent = group.title;
      list.append(heading);
      for (const row of group.rows) {
        const action = actions.find((entry) => entry.id === row.id);
        if (!action) continue;
        list.append(shortcutRow(action, shortcuts, {
          recording: recordingId === action.id,
          conflict: conflict?.id === action.id ? conflict : null,
          onRecord: (id) => {
            recordingId = id;
            conflict = null;
            paint();
            focusBadge(id);
          },
          onCancel: () => {
            recordingId = null;
            conflict = null;
            paint();
            focusBadge(action.id);
          },
          onConflict: (id, label, title) => {
            conflict = { id, label, title };
            paint();
            focusBadge(id);
          },
          onSet: (id, value) => {
            recordingId = null;
            conflict = null;
            shortcuts.setOverride(id, value);
            paint();
            focusBadge(id);
          },
        }));
      }
    }
  };
  const refresh = (): void => {
    recordingId = null;
    conflict = null;
    paint();
  };
  search.addEventListener("input", paint);
  paint();
  section.append(search, list);
  return { element: section, refresh };
}

function shortcutRow(
  action: Action,
  shortcuts: ShortcutPrefs,
  state: {
    recording: boolean;
    conflict: { label: string; title: string } | null;
    onRecord: (id: string) => void;
    onCancel: () => void;
    onConflict: (id: string, label: string, title: string) => void;
    onSet: (id: string, value: ShortcutOverride) => void;
  },
): HTMLElement {
  const wrap = document.createElement("div");
  const row = document.createElement("div");
  row.className = "preference-shortcut";
  const name = document.createElement("span");
  name.className = "preference-shortcut-name";
  name.textContent = action.title;
  const badge = document.createElement("button");
  badge.type = "button";
  badge.className = "preference-key";
  badge.dataset.shortcutId = action.id;
  badge.setAttribute("aria-label", `Shortcut for ${action.title}`);
  const shipped = shortcuts.defaults.get(action.id);
  if (state.conflict) {
    badge.classList.add("conflicting");
    badge.textContent = state.conflict.label;
  } else if (state.recording) {
    badge.classList.add("recording");
    badge.textContent = "…";
  } else if (action.key === undefined) {
    badge.classList.add("unassigned");
    badge.textContent = NOT_SET;
  } else {
    badge.textContent = keyLabel(action.key, shortcuts.mac);
  }
  badge.addEventListener("click", () => { state.onRecord(action.id); });
  badge.addEventListener("keydown", (event) => {
    if (!state.recording && !state.conflict) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === "Escape") {
      state.onCancel();
      return;
    }
    const chord = keyFromEvent(event);
    if (!chord) return;
    const label = keyLabel(chord, shortcuts.mac);
    const held = findShortcutConflict(shortcuts.actions(), chord, action.id);
    if (held !== null) {
      state.onConflict(action.id, label, held);
      return;
    }
    state.onSet(action.id, chord);
  });

  row.append(name, badge);
  if (differsFromDefault(action.key, shipped)) {
    row.append(shortcutControl("Reset", () => { state.onSet(action.id, "default"); }));
  }
  if (action.key !== undefined) {
    row.append(shortcutControl("Clear", () => { state.onSet(action.id, null); }));
  }
  wrap.append(row);
  if (state.conflict) {
    const err = document.createElement("div");
    err.className = "err preferences-conflict";
    err.setAttribute("role", "alert");
    err.textContent = conflictMessage(state.conflict.label, state.conflict.title);
    wrap.append(err);
  }
  return wrap;
}

function shortcutControl(label: "Reset" | "Clear", activate: () => void): HTMLButtonElement {
  const control = document.createElement("button");
  control.type = "button";
  control.className = `preference-key-action ${label.toLowerCase()}`;
  control.textContent = label;
  control.addEventListener("click", activate);
  return control;
}

function warnWhileUnsaved(panels: HTMLElement, store: PreferenceStore): () => void {
  const warning = document.createElement("div");
  warning.className = "err preferences-warning";
  warning.setAttribute("role", "alert");
  warning.textContent = UNSAVED;
  const show = (): void => {
    if (store.unsaved) panels.prepend(warning);
    else warning.remove();
  };
  show();
  return store.watch(show);
}

const DONE: DialogFooter = { choices: [{ label: "Done", kind: "primary" }] };

export async function openPreferences(
  parent: HTMLElement,
  store: PreferenceStore,
  layout: Layout,
  canvas: CanvasPrefs,
  saving: SavingPrefs,
  startup: StartupPrefs,
  shortcuts: ShortcutPrefs,
): Promise<void> {
  const { element, panels, onTab, refreshShortcuts } = build(layout, canvas, saving, startup, shortcuts);
  const stop = warnWhileUnsaved(panels, store);
  let tab: Tab = "General";
  let confirming = false;
  let setFooter: DialogControls["setFooter"] = () => {};

  const paintFooter = (): void => {
    if (tab !== "Shortcuts") {
      setFooter(DONE);
    } else if (confirming) {
      setFooter({
        prompt: "Reset all shortcuts?",
        choices: [
          { label: "Cancel", commit: () => confirmReset(false) },
          {
            label: "Reset",
            kind: "primary",
            commit: () => {
              shortcuts.clearOverrides();
              refreshShortcuts();
              return confirmReset(false);
            },
          },
        ],
      });
    } else {
      setFooter({
        aside: { label: "Reset all", kind: "link", commit: () => confirmReset(true) },
        choices: DONE.choices,
      });
    }
  };

  // Resolves false so the dialog stays open.
  const confirmReset = (value: boolean): Promise<boolean> => {
    confirming = value;
    paintFooter();
    return Promise.resolve(false);
  };

  onTab((next) => {
    tab = next;
    if (next !== "Shortcuts") confirming = false;
    paintFooter();
  });

  await openDialog(parent, {
    title: "Preferences",
    body: element,
    choices: DONE.choices,
    prepare: (sheet, controls) => {
      sheet.classList.add("preferences-dialog");
      setFooter = controls.setFooter;
    },
  });
  stop();
}
