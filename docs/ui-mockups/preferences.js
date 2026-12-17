(() => {
  const { button } = Mock;
  const icon = Mock.preferenceIcon;
  const searchField = (value = "") => `<label class="pref-search">${icon("search")}<input class="f" type="search" value="${value}" placeholder="Search actions or keys" aria-label="Search actions or keys"></label>`;
  const checkmark = '<svg aria-hidden="true" viewBox="0 0 12 12"><path d="m2.4 6 2.2 2.2 5-5"/></svg>';
  const checkbox = (on) => (label) => `<span class="pref-check${on ? " on" : ""}" role="checkbox" aria-checked="${on}" aria-readonly="true" aria-label="${label}">${on ? checkmark : ""}</span>`;
  const alertIcon = { success: "check", warning: "warn", error: "error" };
  const alert = (kind, title, detail, actions = "", dismissible = !actions) => `<div class="app-alert ${kind}">${icon(alertIcon[kind])}<div role="${kind === "success" ? "status" : "alert"}"><strong>${title}</strong><div>${detail}</div>${actions ? `<div class="alert-actions">${actions}</div>` : ""}</div>${dismissible ? `<button class="alert-dismiss" type="button" aria-label="Dismiss alert" data-dismiss-alert>${icon("clear")}</button>` : ""}</div>`;

  const tabs = [
    [["editor", "Editor", "editor"], ["canvas", "Canvas", "canvas"], ["files", "Files", "files"], ["shortcuts", "Shortcuts", "keys"]],
    [["about", "About DrawIt", "info"], ["developer", "Developer", "person"]],
  ];
  const tabPath = (id) => `#preferences/${id === "about" ? "about-drawit" : id}`;
  const nav = (active, linked) => `<nav class="nav" aria-label="Preferences">${tabs.map((group) => `<div class="nav-group">${group.map(([id, name, mark]) => {
    const cls = `ptab${id === active ? " on" : ""}`;
    const content = `${icon(mark, true)}<span>${name}</span>`;
    return linked ? `<a class="${cls}" href="${tabPath(id)}"${id === active ? ' aria-current="page"' : ""}>${content}</a>` : `<span class="${cls}">${content}</span>`;
  }).join("")}</div>`).join("")}</nav>`;
  const intro = (title, description) => `<div class="intro"><h2>${title}</h2><p>${description}</p></div>`;
  const group = (title, contents) => `<section class="settings-group"><h3>${title}</h3>${contents}</section>`;
  const row = (mark, label, value, note = "") => `<div class="setting-row">${icon(mark)}<div class="setting-copy">${label}${note ? `<span class="aside">${note}</span>` : ""}</div>${typeof value === "function" ? value(label) : value}</div>`;
  const radio = (on) => (label) => `<span class="radio${on ? " on" : ""}" role="radio" aria-checked="${on}" aria-label="${label}"></span>`;
  const keycaps = (keys) => keys ? `<span class="keys">${keys.split(" ").map((key) => `<kbd class="kbd">${key}</kbd>`).join("")}</span>` : '<span class="unassigned">Set shortcut</span>';
  const grid = { grid: false, snap: false };
  const close = button("Done", "primary");
  const done = `<span class="aside">Changes apply immediately</span>${close}`;
  const prefs = (active, contents, foot = done, overlay = "", linked = true) => Mock.dialog(
    `<span class="prefs-title">${icon("gear")}Preferences</span>`,
    `<div class="prefs">${nav(active, linked)}<div class="pbody${active === "shortcuts" ? " key-pane" : ""}">${contents}</div></div>`,
    foot,
    Mock.editor({ status: "none", extra: Mock.statusPill("full", undefined, grid) }),
    "sheet-prefs",
  ) + overlay;

  const editor = intro("Editor", "Choose what stays visible around the canvas.") +
    group("Show in editor",
      row("library", "Library panel", checkbox(true)) +
      row("properties", "Properties panel", checkbox(true)) +
      row("toolbar", "Toolbar", checkbox(true)) +
      row("status", "Status pill", checkbox(true))) +
    group("Layout", row("layoutReset", "Panel sizes and toolbar position", button("Reset layout"), "Hidden items stay hidden."));
  const canvas = intro("Canvas", "Set the grid and how you navigate the canvas.") +
    group("Grid",
      row("grid", "Show grid", checkbox(grid.grid)) +
      row("snap", "Snap to grid", checkbox(grid.snap)) +
      row("measure", "Grid spacing", '<label class="setting-number"><input type="number" value="8" min="4" max="128" step="1" inputmode="numeric" aria-label="Grid spacing in pixels"><span class="unit" aria-hidden="true">px</span></label>')) +
    group("Mouse wheel",
      row("hand", "Pan", radio(true), "Ctrl + scroll zooms.") +
      row("magnify", "Zoom", radio(false), "Ctrl + scroll pans.") +
      '<p class="section-note">Pinch always zooms.</p>');
  const files = intro("Files", "Set when edits are saved and where DrawIt opens.") +
    group("Autosave",
      row("libraryFolder", "DrawIt library", checkbox(true)) +
      row("folderOpen", "Folders opened directly", checkbox(false))) +
    group("On launch",
      row("clock", "Reopen last project or folder", radio(true)) +
      row("home", "Show start screen", radio(false)));
  const saveWarning = alert("warning", "Preferences can’t be saved", "Changes last until DrawIt closes.");
  const placeholder = "Placeholder. Content and layout need review before implementation planning.";
  const view = (title, note, draw, mode = title) => [title, note, draw, 1, "win-tall", mode];
  const gallery = (shortcuts) => ["Preferences", [
    view("Editor", "Square checkboxes control visibility. Resetting the layout leaves visibility alone.", () => prefs("editor", editor)),
    view("Canvas", "Grid spacing is one field with a fixed px suffix. The Mouse wheel heading is text only.", () => prefs("canvas", canvas)),
    view("Files", "Two autosave scopes above the launch choices.", () => prefs("files", files)),
    view("About DrawIt", placeholder, () => prefs("about", intro("About DrawIt", "Content pending."), close)),
    view("Developer", placeholder, () => prefs("developer", intro("Developer", "Content pending."), close)),
    view("Preferences not saved", "The bottom-right warning stays until dismissed. The dialog keeps working.", () => prefs("editor", editor, done, saveWarning), "Save failure"),
  ], ["Editor", "Canvas", "Files", shortcuts, "About DrawIt", "Developer", "Save failure"]];

  document.addEventListener("click", (event) => {
    const dismiss = event.target.closest("[data-dismiss-alert]");
    if (dismiss) dismiss.closest(".app-alert").hidden = true;
  });

  globalThis.MockPreferences = { group: gallery, icon, searchField, checkbox, alert, intro, settingsGroup: group, row, radio, keycaps, close, prefs, view };
})();
