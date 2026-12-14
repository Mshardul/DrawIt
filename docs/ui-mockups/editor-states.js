globalThis.MockEditorStates = (() => {
  const { button, dialog, editor, statusPill } = Mock;
  const menuGroups = [
    [["Delete", "DELETE"], ["Duplicate", "⌘ D"], ["Lock", "⇧ ⌘ L"]],
    [["Select inside", "⇧ ⌘ A", true], ["Select all", "⌘ A"]],
    [
      ...["left", "centre", "right", "top", "middle", "bottom"].map((direction) => [`Align ${direction}`, "", true]),
      ["Distribute horizontally", "", true], ["Distribute vertically", "", true],
      ["Bring to front"], ["Send to back", "", true],
    ],
    [["Copy style", "⌥ ⌘ C"], ["Paste style", "⌥ ⌘ V", true]],
  ];
  const contextMenu = `<div class="cmenu text-menu" role="menu" aria-label="Selection actions">${menuGroups.map((group) =>
    group.map(([label, key, disabled]) => `<button type="button" role="menuitem"${disabled ? " disabled" : ""}>${label}${key ? `<kbd>${key}</kbd>` : ""}</button>`).join("")
  ).join('<div class="rule" role="separator"></div>')}</div>`;

  const choice = (label, checked, group) => `<label class="pref-row"><input ${group ? `type="radio" name="${group}"` : 'type="checkbox"'}${checked ? " checked" : ""}>${label}</label>`;
  const section = (name, body) => `<section><h3>${name}</h3>${body}</section>`;
  const general =
    section("Interface", ["Library panel", "Properties panel", "Toolbar", "Status pill"].map((label) => choice(label, true)).join("") +
      `<div class="pref-row">${button("Reset layout")}<span class="aside">Panel widths and toolbar position</span></div>`) +
    section("Canvas", choice("Show grid", false) + choice("Snap to grid", false) +
      '<label class="pref-row">Grid size <input class="f pref-grid-size" type="number" value="8" min="4" max="128" step="1" aria-label="Grid size"><span class="aside">px</span></label>' +
      '<div class="aside pref-wheel">Mouse wheel</div>' +
      choice("Pans the view; Ctrl+wheel zooms", true, "wheel") + choice("Zooms the view; Ctrl+wheel pans", false, "wheel")) +
    section("Saving", choice("Autosave in the library", true) + choice("Autosave in opened folders", false)) +
    section("Startup", choice("Reopen the last project or folder", true, "launch") + choice("Show the start screen", false, "launch"));

  const shortcuts = [
    ["Tools", [["Select", "V"], ["Hand", "H"], ["Line", "L"], ["Arrow", "A"], ["Frame", "F"], ["Rectangle", "R"], ["Ellipse", "O"], ["Text", "T"], ["Image", "I"]]],
    ["Editing", [["Undo", "⌘ Z"], ["Redo", "⇧ ⌘ Z"], ...menuGroups.flat()]],
    ["View", [
      ["Grid", "G"], ["Snap", "⇧ G"], ["Zoom in", "⌘ ="], ["Zoom out", "⌘ −"], ["Reset zoom", "⌘ 0"], ["Zoom to fit", "⇧ 1"], ["Zoom to selection", "⇧ 2"],
      ...["library panel", "properties panel", "toolbar", "status pill"].map((label) => [`Toggle ${label}`]),
    ]],
    ["Files", [["Save", "⌘ S"], ["Preferences…"]]],
  ];
  function shortcutList(query = "", state = "") {
    const filter = query.toLowerCase();
    return `<input class="f" type="search" value="${query}" placeholder="Search actions or keys" aria-label="Search actions or keys">${shortcuts.map(([name, commands]) => {
      const rows = commands.filter(([label, key]) => label.toLowerCase().includes(filter) || key?.toLowerCase().includes(filter));
      if (!rows.length) return "";
      return `<h3>${name}</h3>${rows.map(([label, key]) => {
        const target = label === "Zoom to fit";
        const status = (target && state) || (key ? "" : "unassigned");
        const keyValue = { recording: "…", conflicting: "⇧ 2", custom: "⇧ 3", unassigned: "Not set" };
        const value = keyValue[status] || key;
        const reset = status === "custom" ? '<button type="button" class="pref-key-action reset">Reset</button>' : "";
        const clear = key ? '<button type="button" class="pref-key-action clear">Clear</button>' : "";
        const conflict = status === "conflicting" ? '<div class="err pref-conflict" role="alert">⇧ 2 is already used by Zoom to selection. Press another key.</div>' : "";
        return `<div class="pref-key-row"><span>${label}</span><button type="button" class="pref-key ${status}" aria-label="Shortcut for ${label}">${value}</button>${reset}${clear}</div>${conflict}`;
      }).join("")}`;
    }).join("")}`;
  }

  const space = '<span class="sp"></span>';
  const done = space + button("Done", "primary");
  const routeButton = (label, route, kind = "") => `<button type="button" class="btn ${kind}" data-prefs-route="${route}">${label}</button>`;
  const shortcutFooter = routeButton("Reset all", "shortcuts/reset-all-shortcuts", "link") + done;
  const resetFooter = `<span>Reset all shortcuts?</span>${space}${routeButton("Cancel", "shortcuts")}${routeButton("Reset", "shortcuts", "primary")}`;
  const saveNotice = `<div class="err pref-warning" role="alert">Preferences can't be saved. Changes last until DrawIt closes.</div>`;
  const tabs = ["General", "Shortcuts"];
  const sheet = (id, active, contents, foot, warning = "") => dialog(
    "Preferences",
    `<div class="pref-nav" role="tablist" aria-label="Preferences" aria-orientation="vertical">${tabs.map((tab) => {
      const selected = tab === active;
      const route = tab.toLowerCase();
      return `<button type="button" id="${id}-${route}" role="tab" data-prefs-route="${route}" aria-controls="${id}-panel" aria-selected="${selected}" tabindex="${selected ? 0 : -1}">${tab}</button>`;
    }).join("")}</div><div class="pref-content">${warning}<div id="${id}-panel" role="tabpanel" aria-labelledby="${id}-${active.toLowerCase()}">${contents}</div></div>`,
    foot,
    editor({ panel: "empty", noProps: true, status: "none", extra: statusPill("full", undefined, { grid: false, snap: false }) }),
    "sheet-preferences",
  );
  const view = (title, note, render, mode = title) => [title, note, render, 1, "win-tall", mode];
  const shortcutView = (title, note, query, state, foot = shortcutFooter) => view(
    title, note, () => sheet(title.toLowerCase().replaceAll(" ", "-") + "-tab", "Shortcuts", shortcutList(query, state), foot), "Shortcuts",
  );
  const preferences = ["Preferences", [
    view("General", 'Interface, Canvas, Saving and Startup fit in the sheet. <a href="ui-explore.html#preferences">Explore alternate layouts</a>.', () => sheet("general-tabs", "General", general, done)),
    shortcutView("Shortcuts", "The action list scrolls within the sheet. Unassigned actions say Not set.", ""),
    shortcutView("Shortcut search", "Search filters by action name or key.", "zoom"),
    shortcutView("No shortcut matches", "The search field stays in place above an empty list.", "crop"),
    shortcutView("Shortcut recording", "An outlined chip shows an ellipsis while it waits for a new key.", "zoom", "recording"),
    shortcutView("Shortcut conflict", "The rejected key appears in the chip with a message below its row.", "zoom", "conflicting"),
    shortcutView("Custom shortcut", "A custom binding offers Reset to restore the default.", "zoom", "custom"),
    shortcutView("Reset all shortcuts", "Confirmation appears in the footer without changing the sheet size.", "", "", resetFooter),
    view("Preferences not saved", "The notice sits above the settings. All four General sections still fit.", () => sheet("unsaved-tabs", "General", general, done, saveNotice), "Save failure"),
  ], ["General", "Shortcuts", "Save failure"]];

  function navigate(route, focusTab = false) {
    const hash = `#preferences/${route}`;
    const focus = () => document.querySelector('.pref-nav [aria-selected="true"]')?.focus({ preventScroll: true });
    if (focusTab) {
      if (location.hash === hash) focus();
      else window.addEventListener("hashchange", focus, { once: true });
    }
    location.hash = hash;
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-prefs-route]");
    if (button) navigate(button.dataset.prefsRoute, button.matches('[role="tab"]'));
  });
  document.addEventListener("keydown", (event) => {
    const tab = event.target.closest('.pref-nav [role="tab"]');
    if (!tab || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
    event.preventDefault();
    navigate(tab.dataset.prefsRoute === "general" ? "shortcuts" : "general", true);
  });

  return { contextMenu, preferences };
})();
