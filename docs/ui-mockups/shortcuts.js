globalThis.MockShortcuts = (() => {
  const { button } = Mock;
  const { icon, intro, searchField, keycaps, close, prefs, view, settingsGroup, alert } = MockPreferences;
  const groups = {
    Tools: {
      "tool-select": ["Select", ["V"]],
      "tool-hand": ["Hand", ["H"]],
      "tool-rect": ["Rectangle", ["R"]],
      "tool-ellipse": ["Ellipse", ["O"]],
      "tool-line": ["Line", ["L"]],
      "tool-arrow": ["Arrow", ["A"]],
      "tool-text": ["Text", ["T"]],
      "tool-frame": ["Frame", ["F"]],
      "tool-image": ["Image", ["I"]],
    },
    Editing: {
      undo: ["Undo", ["⌘ Z"]],
      redo: ["Redo", ["⇧ ⌘ Z"]],
      delete: ["Delete", ["Delete", "Backspace"]],
      duplicate: ["Duplicate", ["⌘ D"]],
      lock: ["Lock", ["⇧ ⌘ L"], "locked"],
      "select-inside": ["Select inside", ["⇧ ⌘ A"], "selectInside"],
      "select-all": ["Select all", ["⌘ A"], "selectAll"],
      "align-left": ["Align left", [], "alignLeft"],
      "align-centre": ["Align centre", [], "alignCentre"],
      "align-right": ["Align right", [], "alignRight"],
      "align-top": ["Align top", [], "alignTop"],
      "align-middle": ["Align middle", [], "alignMiddle"],
      "align-bottom": ["Align bottom", [], "alignBottom"],
      "distribute-horizontal": ["Distribute horizontally", [], "distributeH"],
      "distribute-vertical": ["Distribute vertically", [], "distributeV"],
      "bring-to-front": ["Bring to front", [], "toFront"],
      "send-to-back": ["Send to back", [], "toBack"],
      "copy-style": ["Copy style", ["⌥ ⌘ C"], "copyStyle"],
      "paste-style": ["Paste style", ["⌥ ⌘ V"], "pasteStyle"],
      "nudge-small": ["Nudge 1 px", ["← ↑ → ↓"], "select"],
      "nudge-large": ["Nudge 10 px", ["⇧ + arrows"], "select"],
    },
    View: {
      grid: ["Grid", ["G"]],
      snap: ["Snap", ["⇧ G"]],
      "zoom-in": ["Zoom in", ["⌘ +", "⌘ ="], "zoomIn"],
      "zoom-out": ["Zoom out", ["⌘ −"], "zoomOut"],
      "zoom-reset": ["Reset zoom", ["⌘ 0"], "magnify"],
      "zoom-fit": ["Zoom to fit", ["⇧ 1"], "fit"],
      "zoom-selection": ["Zoom to selection", ["⇧ 2"], "fitSelection"],
      "toggle-library": ["Toggle library panel", [], "library"],
      "toggle-properties": ["Toggle properties panel", [], "properties"],
      "toggle-toolbar": ["Toggle toolbar", [], "toolbar"],
      "toggle-status": ["Toggle status pill", [], "status"],
    },
    Files: {
      save: ["Save", ["⌘ S"]],
      preferences: ["Preferences…", [], "gear"],
    },
    Fixed: {
      escape: ["Cancel, then Select, then clear selection", ["Esc"], "clear"],
      pan: ["Pan while held", ["Space"], "hand"],
    },
  };
  const actions = (category) => Object.entries(groups[category]).map(([id, [label, defaults, mark = id.replace(/^tool-/, "")]]) =>
    ({ id, label, mark, defaults, keys: defaults[0] || "" }));
  const names = Object.keys(groups);
  const categories = (active) => `<nav class="categories" aria-label="Shortcut categories">${names.map((name) =>
    `<a class="btn${name === active ? " current" : ""}" href="#preferences/shortcuts/${name.toLowerCase()}"${name === active ? ' aria-current="page"' : ""}>${name}</a>`).join("")}</nav>`;
  const cards = (name, commands, editable = false, selectedId) => `<section>
    <h3 class="key-category">${name}</h3>
    <div class="key-grid">${commands.map(({ id, label, mark, keys }) => {
      const selected = id === selectedId;
      const content = `${icon(mark)}<span class="key-name">${label}</span>${keycaps(keys)}`;
      const cls = `key-card${selected ? " current" : ""}`;
      return editable
        ? `<button type="button" class="${cls}" data-shortcut-id="${id}" aria-pressed="${selected}">${content}</button>`
        : `<div class="${cls}">${content}</div>`;
    }).join("")}</div></section>`;
  const top = (query = "") => `<div class="shortcut-intro">${intro("Keyboard shortcuts", "Find an action or search by its keys.")}
    <a class="aside" href="#reference/keyboard-shortcuts">View default shortcuts</a></div>${searchField(query)}`;
  const footer = button("Reset all shortcuts", "link") + close;
  const shortcuts = (contents, foot = footer, overlay) => prefs("shortcuts", contents, foot, overlay);
  const category = (name) => top() + categories(name) + cards(name, actions(name));

  const zoom = actions("View").filter(({ id }) => id.startsWith("zoom-"));
  const fit = zoom.find(({ id }) => id === "zoom-fit");
  const selection = zoom.find(({ id }) => id === "zoom-selection");
  const captureActions = [fit, selection, ...zoom.slice(0, 2)];
  const captureFooter = ({ label }) => `<div class="capture-footer">
    <div class="capture-target"><strong>${label}</strong><button class="btn link" type="button" data-reset-shortcut>Reset to default</button></div>
    <span class="capture-prompt">${icon("keys")}Press new shortcut</span>
    <button class="btn" type="button" data-cancel-capture>Cancel</button>
  </div>`;
  const footerCapture = () => shortcuts(top() + categories("View") +
    `<div class="footer-capture-options">${cards("View", [{ ...fit, keys: "⇧ 3" }, ...captureActions.slice(1)], true, fit.id)}</div>`, captureFooter(fit));
  const setCapture = (options, selected = null) => {
    for (const card of options.querySelectorAll("[data-shortcut-id]")) {
      card.classList.toggle("current", card === selected);
      card.setAttribute("aria-pressed", String(card === selected));
    }
    const command = captureActions.find(({ id }) => id === selected?.dataset.shortcutId);
    options.closest(".sheet-prefs").querySelector(".ft").innerHTML = command ? captureFooter(command) : footer;
  };
  document.addEventListener("click", (event) => {
    const options = document.querySelector(".footer-capture-options");
    if (!options) return;
    const card = event.target.closest("[data-shortcut-id]");
    const selected = options.querySelector('[aria-pressed="true"]');
    if (card && options.contains(card)) {
      if (card !== selected) setCapture(options, card);
      return;
    }
    if (!selected) return;
    const reset = event.target.closest("[data-reset-shortcut]");
    const cancel = event.target.closest("[data-cancel-capture]");
    if (!reset && !cancel && event.target.closest(".ft") === options.closest(".sheet-prefs").querySelector(".ft")) return;
    if (reset) {
      const { keys } = captureActions.find(({ id }) => id === selected.dataset.shortcutId);
      selected.querySelector(".keys, .unassigned").outerHTML = keycaps(keys);
    }
    setCapture(options);
    if (reset || cancel) selected.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const options = document.querySelector(".footer-capture-options");
    const selected = options?.querySelector('[aria-pressed="true"]');
    if (!selected) return;
    const inFooter = event.target.closest(".capture-footer");
    setCapture(options);
    if (inFooter) selected.focus({ preventScroll: true });
  });

  const descriptions = {
    Tools: "The tool icon, name and key are close together.",
    Editing: "Assigned and unassigned editing actions use the same cards. Scroll within the sheet for the full category.",
    View: "Zoom, grid, snap and interface visibility actions share the View category.",
    Files: "Save has a binding. Preferences is available to bind.",
    Fixed: "Read-only. Escape and the held Space key cannot be rebound.",
  };
  const state = (title, note, draw) => view(title, note, draw, "States");
  const conflict = alert("error", "Shortcut already in use", `${selection.keys} belongs to ${selection.label}. ${fit.label} stays on ${fit.keys}.`);
  const group = ["Shortcuts", [
    ...names.map((name) => view(`${name} cards`, descriptions[name], () => shortcuts(category(name)), name)),
    state("Footer capture", "Select a card to capture in the footer. Its current key stays on the card. Clicking elsewhere or pressing Esc cancels; Reset to default restores the factory key.", footerCapture),
    state("Shortcut search", "Search across categories. Results keep the compact card layout.", () => shortcuts(top("zoom") + cards("View", zoom))),
    state("Shortcut conflict", "Capture ends and the card keeps its last valid key. The bottom-right alert names the conflict.", () => shortcuts(top("zoom") + cards("View", zoom), footer, conflict)),
    state("No shortcut matches", "Keep search in place and explain how to refine it.", () => shortcuts(top("crop") + settingsGroup("No matching shortcuts", '<p class="section-note">Try another action name or key.</p>'))),
    state("Reset all shortcuts", "Keep confirmation in the footer.", () => shortcuts(category("Files"), `<span>Restore all default shortcuts?</span><span class="sp"></span>${button("Cancel")}${button("Restore defaults", "primary")}`)),
  ], [...names, "States"]];

  const referenceChord = (chord) => keycaps(chord.replaceAll("⌘", "Cmd/Ctrl").replaceAll("⌥", "Alt").replaceAll("⇧", "Shift"));
  const referenceSection = (name) => `<section class="reference-section"><h3>${name}</h3><dl>${actions(name).map(({ id, label, defaults }) =>
    `<div class="shortcut-row" data-action="${id}"><dt>${label}</dt><dd>${defaults.length ? defaults.map(referenceChord).join(" <span>or</span> ") : "Not assigned"}</dd></div>`).join("")}</dl></section>`;
  const reference = ["Keyboard shortcuts", [
    ["Default bindings", "A read-only reference, separate from the cards in Preferences.", () =>
      `<div class="page shortcut-reference">
        <header><a href="#preferences/shortcuts">Back to Shortcuts</a><h2>Keyboard shortcuts</h2>
        <p>Default bindings only. Custom bindings and mouse gestures aren’t shown.</p>
        <p>Use Command on macOS and Ctrl on Windows and Linux. Alt is Option on macOS.</p></header>
        <div class="reference-groups">${names.map(referenceSection).join("")}</div>
      </div>`, 0, "shortcut-reference-view"],
  ]];

  return { group, reference };
})();
