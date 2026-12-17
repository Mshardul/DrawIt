globalThis.MockEditorStates = (() => {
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

  return { contextMenu };
})();
