(() => {
  const { button, iconButton, drop, segment, message } = Mock;
  const { icon, checkbox, alert, searchField, prefs, intro, settingsGroup: group, row, radio, keycaps } = MockPreferences;
  const example = ([title, description, demos]) => `<section class="example"><h3>${title}</h3><p>${description}</p><div class="demo">${demos}</div></section>`;
  const review = (title, description, examples) => `<div class="page control-reference"><h2>${title}</h2><p class="lede">${description}</p><div class="examples">${examples.map(example).join("")}</div></div>`;
  const form = (label, content, cls = "") => `<label class="field-block ${cls}"><span class="cap">${label}</span>${content}</label>`;
  const option = (content, label) => `<div class="demo-option">${content}<span>${label}</span></div>`;
  const iconOnly = (mark, label, state) => `<button type="button" class="btn icon-only" aria-label="${label}" title="${label}"${state === undefined ? "" : ` aria-pressed="${state}"`}>${icon(mark)}</button>`;
  const reference = (title, description, examples, detail = "DrawIt control standards.") =>
    [title, detail, () => review(title, description, examples), 0, "win-controls", title];

  const choices = {
    selection: intro("Canvas", "Choose what the canvas shows and how scrolling works.") +
      group("Independent choices",
        row("grid", "Show grid", checkbox(false)) +
        row("status", "Show coordinates", checkbox(true)) +
        row("library", "Show diagram outline", '<input class="choice-reference" type="checkbox" checked aria-label="Show diagram outline">', "Native checkbox reference.")) +
      group("Mouse wheel",
        row("hand", "Pan", radio(true), "Ctrl + scroll zooms.") +
        row("magnify", "Zoom", radio(false), "Ctrl + scroll pans.")),
    compact: intro("Canvas", "Choose how drawing and navigation controls are presented.") +
      group("Display",
        row("grid", "Grid pattern", segment(["Dots", "Lines"], 0)) +
        row("toolbar", "Pinned tools", `<span class="choice-example">${iconOnly("select", "Select", true)}${iconOnly("hand", "Hand", false)}</span>`, "Select is on; Hand is off.") +
        row("locked", "Selection lock", `<span class="choice-example">${iconOnly("locked", "Lock selected items", "mixed")}</span>`, "Some selected items are locked.")) +
      group("Shortcut controls", row("fit", "Zoom to fit", keycaps("⇧ 1")) + row("library", "Toggle library panel", keycaps(""))),
  };
  const alerts = {
    success: alert("success", "Layout reset", "Panel sizes and toolbar position restored."),
    warning: alert("warning", "Preferences can’t be saved", "Changes last until DrawIt closes."),
    error: alert("error", "Shortcut already in use", "⇧ 2 belongs to Zoom to selection."),
  };
  const sample = (kind) => `<div class="notice-sample">${alerts[kind]}</div>`;
  const modes = ["Buttons", "Inputs", "Choices", "Choices in Preferences", "Editor controls", "Feedback"];
  const scenes = [
    reference("Buttons", "Text remains visible for unfamiliar actions and dialog decisions.", [
      ["Primary", "Use one main action in a dialog. Disable unavailable actions.", button("Done", "primary") + button("Create", "primary", true)],
      ["Secondary", "Use for supporting actions or exits that leave values unchanged.", button("Reset layout") + button("Cancel")],
      ["Destructive", "Reserve for permanent or consequential actions.", button("Delete permanently", "danger")],
      ["Link-style action", "Use for low-emphasis actions in settings or dialogs.", button("Clear", "link") + button("Restore default", "link")],
      ["Icon and label", "Pair a familiar symbol with a visible action name.", iconButton("folderOpen", "Open folder") + iconButton("import", "Import")],
      ["Icon only", "Use an accessible name and a tooltip where space is tight.", iconOnly("undo", "Undo") + iconOnly("gear", "Preferences")],
      ["Menu trigger and items", "Use a compact overflow entry for secondary actions.", '<button type="button" class="btn" aria-label="More actions">⋯</button><div class="menu"><div>Rename</div><div>Move to project…</div><div class="d">Delete</div></div>'],
      ["Navigation and categories", "Tint the active destination. Keep category filters compact.", '<span class="tab-demo" aria-current="true">Editor</span><span class="tab-demo">Canvas</span><span class="btn">Tools</span><span class="btn">View</span>'],
    ]),
    reference("Inputs", "Give fields a visible label and show units when the value needs them.", [
      ["Text", "Show an invalid name and the reason it is refused.", form("Diagram name", '<input class="f" value="Home network">') + form("Project name", '<input class="f bad" value="Home network" aria-invalid="true">') + message("A project named “Home network” already exists.")],
      ["Search", "Use a search icon to support the field label.", searchField()],
      ["Number and unit", "Keep a short numeric value next to its unit.", form("Grid spacing (px)", '<input class="f num" type="number" value="8" min="4" max="128" step="1">', "short")],
      ["Select menu", "Use when a list of named choices is too long to show at once.", form("Font", '<select class="f"><option>Inter</option><option>Source Serif 4</option><option>JetBrains Mono</option></select>')],
      ["Multiline text", "Use for editable text that can span multiple lines.", form("Diagram label", '<textarea class="f" rows="2">Network overview\nOffice and guest Wi-Fi</textarea>')],
      ["File picker and drop zone", "Offer an explicit file chooser alongside drag and drop.", drop('<p>Drop a .drawit.kdl file here</p><input type="file" accept=".kdl" aria-label="Choose a DrawIt file">')],
      ["Colour input and swatch", "Show a direct colour input and a saved swatch.", '<input class="style-color" type="color" value="#1a73e8" aria-label="Custom colour"><span class="swatch" aria-label="Black swatch" role="img"></span>'],
    ]),
    reference("Choices", "Use squares for independent choices and circles for mutually exclusive choices.", [
      ["Preferences checkbox", "Use a checkmark for on and leave the unchecked square empty.", `<div class="demo-options">${option(checkbox(true)("Library panel"), "Library panel")}${option(checkbox(false)("Show grid"), "Show grid")}</div>`],
      ["Native checkbox", "Working reference for checked and unchecked behavior.", '<fieldset class="demo-options"><legend class="cap">Transparent background</legend><label class="demo-option"><input type="checkbox" checked> Include transparency</label></fieldset>'],
      ["Radio choices", "Keep all options visible when there are only two or three.", '<fieldset class="demo-options"><legend class="cap">Mouse wheel</legend><label class="demo-option"><input type="radio" name="control-wheel" checked> Pan</label><label class="demo-option"><input type="radio" name="control-wheel"> Zoom</label></fieldset>'],
      ["Segmented control", "Use for short peer options, such as export scale or text alignment.", segment(["1×", "2×", "3×"], 1)],
      ["Icon toggle and mixed state", "Show selected, unselected, and mixed states for compact editor controls.", iconOnly("grid", "Grid", true) + iconOnly("snap", "Snap", false) + iconOnly("locked", "Lock", "mixed") + '<span class="aside">Mixed lock</span>'],
      ["Shortcut keycap", "Show each key in an outlined cap. Missing bindings say what to do.", `${keycaps("⇧ 1")}${keycaps("⌘ Z")}${button("Set shortcut")}`],
    ], 'Compare isolated controls or <a href="#reference/controls/choices-in-preferences">see them in Preferences rows</a>.'),
    ["Checkboxes and radios", "Example settings for comparing independent and mutually exclusive choices in context.", () => prefs("canvas", choices.selection, undefined, "", false), 1, "win-tall", "Choices in Preferences"],
    ["Compact controls", "Example settings for segments, icon toggle states, and assigned or unassigned keycaps.", () => prefs("canvas", choices.compact, undefined, "", false), 1, "win-tall", "Choices in Preferences"],
    reference("Editor controls", "Use compact controls around the canvas and within the side panels.", [
      ["Status and file pills", "Group frequently used controls and provide a readout.", Mock.statusPill("compact") + Mock.filePill("✓ Saved", "network")],
      ["Shape tile", "Give the library glyph most of its tile; keep the name short.", `<div class="card review-tile"><div class="ibox">${icon("rect")}</div><small>Rectangle</small></div><div class="card review-tile"><div class="ibox">${icon("ellipse")}</div><small>Ellipse</small></div>`],
      ["Property controls", "Group related commands with an icon for each.", iconOnly("alignLeft", "Align left") + iconOnly("alignCentre", "Align centre") + iconOnly("alignRight", "Align right")],
      ["Position and size", "Place compact numeric fields by their labels.", form("X (px)", '<input class="f num" type="number" value="80">', "short") + form("Y (px)", '<input class="f num" type="number" value="64">', "short")],
      ["Folder breadcrumb", "Use short path segments to navigate folders.", `<div class="crumbs">${Mock.crumbs(["Home", "Documents", "DrawIt"])}</div>`],
    ]),
    reference("Feedback", "Keep validation next to the field. App alerts appear without moving the underlying content.", [
      ["Timed alert", "Pin notices to the bottom right of the visible viewport. Dismiss them or let them close after five seconds.", '<button class="btn" type="button" data-demo-alert="success">Show timed alert</button>'],
      ["Persistent warning", "A save-failure alert does not time out. Dismissing it does not resolve the failure.", sample("warning")],
      ["Rejected shortcut", "A dismissible timed alert leaves the last valid binding in place.", sample("error")],
      ["Field validation", "Show guidance next to the value the user needs to fix.", form("Grid spacing (px)", '<input class="f num bad" value="150" aria-invalid="true">', "short") + message("Enter a whole number from 4 to 128.")],
      ["Confirmation", "Ask before a consequential operation. Put the available actions in the same context.", '<div>Restore all default shortcuts?</div>' + button("Cancel") + button("Restore defaults", "primary")],
    ]),
  ];

  const slot = document.getElementById("control-alert-slot");
  let timer;
  let origin;
  const clearAlert = () => {
    clearTimeout(timer);
    if (slot.contains(document.activeElement)) origin?.focus({ preventScroll: true });
    slot.textContent = "";
  };
  slot.addEventListener("click", (event) => {
    if (event.target.closest("[data-dismiss-alert]")) clearAlert();
  });
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-demo-alert]");
    if (event.target.closest(".ctl button") || trigger) clearAlert();
    if (!trigger) return;
    origin = trigger;
    slot.innerHTML = alerts[trigger.dataset.demoAlert];
    timer = setTimeout(clearAlert, 5000);
  });

  globalThis.MockControls = { group: ["Controls", scenes, modes] };
})();
