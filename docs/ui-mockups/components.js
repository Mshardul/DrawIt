(() => {
const TH = [
  {
    r: [
      [10, 12, 34, 22],
      [76, 12, 34, 22],
      [43, 50, 34, 22],
    ],
    l: [
      [44, 23, 76, 23],
      [27, 34, 55, 50],
      [93, 34, 65, 50],
    ],
  },
  {
    r: [
      [8, 28, 28, 20],
      [46, 10, 28, 20],
      [46, 44, 28, 20],
      [84, 28, 28, 20],
    ],
    l: [
      [36, 38, 46, 20],
      [36, 38, 46, 54],
      [74, 20, 84, 36],
      [74, 54, 84, 40],
    ],
  },
  {
    r: [
      [8, 8, 44, 18],
      [68, 8, 44, 18],
      [8, 50, 44, 18],
      [68, 50, 44, 18],
    ],
    l: [
      [52, 17, 68, 17],
      [30, 26, 30, 50],
      [90, 26, 90, 50],
      [52, 59, 68, 59],
    ],
  },
  {
    r: [
      [44, 6, 32, 16],
      [10, 34, 32, 16],
      [78, 34, 32, 16],
      [44, 58, 32, 14],
    ],
    l: [
      [60, 22, 26, 34],
      [60, 22, 94, 34],
      [26, 50, 54, 58],
      [94, 50, 66, 58],
    ],
  },
];
const thumb = (i, cls = "") => {
  const d = TH[i % 4];
  return `<svg class="thumb ${cls}" viewBox="0 0 120 76">${d.r.map((a) => `<rect x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}" rx="3"/>`).join("")}${d.l.map((a) => `<line x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}"/>`).join("")}</svg>`;
};
const icon = (cls, vb, p) =>
  `<svg class="ic ${cls}" viewBox="${vb}">${p}</svg>`;
const fo = () =>
  icon("ic-sm ic-muted", "0 0 18 18", '<path d="M2 5h5l1.5 2H16v8H2z"/>');
const fi = (cls = "ic-md") =>
  icon(
    cls + " ic-muted",
    "0 0 18 18",
    '<path d="M4 2h7l3 3v11H4z"/><path d="M11 2v3h3"/>',
  );
const UI = {
  select: '<path d="M3 3.2l14 8.4-6.2 1-3.2 5.6z"/>',
  hand: '<path d="M5.3 11.4V5.1a1.45 1.45 0 012.9 0V9.6M8.2 9.6V3.3a1.45 1.45 0 012.9 0v6.3M11.1 9.6V4.3a1.45 1.45 0 012.9 0v5.5M14 9.8V6.9a1.45 1.45 0 012.85 0v5.9c0 4.1-2.4 6.6-6.2 6.6-2.9 0-4.5-1.2-6-3.4L3.15 11.3a1.45 1.45 0 012.35-1.7l1.15 1.4"/>',
  rect: '<rect x="3" y="5" width="14" height="10" rx="1"/>',
  ellipse: '<ellipse cx="10" cy="10" rx="7" ry="5.4"/>',
  line: '<path d="M3 16.5L17 3.5"/>',
  arrow: '<path d="M3 16.5L17 3.5M10.2 3.5H17v6.8"/>',
  text: '<path d="M3 6.4V3.5h14v2.9M10 3.5v13M7.4 16.5h5.2"/>',
  frame: '<path d="M6.2 3v14M13.8 3v14M3 6.2h14M3 13.8h14"/>',
  image:
    '<rect x="3" y="4" width="14" height="12" rx="1"/><circle cx="7.2" cy="8" r="1.4"/><path d="M3.8 15.2l4.6-4.6 3 3 2-2 3.6 3.2"/>',
  home: '<path d="M3.5 9L10 3.5 16.5 9M5.5 8v8.5h9V8"/>',
  undo: '<path d="M7 5L3.5 8.5 7 12M4 8.5h8a4 4 0 010 8h-2"/>',
  redo: '<path d="M13 5l3.5 3.5L13 12M16 8.5H8a4 4 0 000 8h2"/>',
  export: '<path d="M10 12.5V3M6.5 6.5L10 3l3.5 3.5M4 11.5V17h12v-5.5"/>',
  gear: '<path d="M8.7 2.5h2.6l.4 2.1 1.5.9 2-.7 1.3 2.3-1.6 1.4v3l1.6 1.4-1.3 2.3-2-.7-1.5.9-.4 2.1H8.7l-.4-2.1-1.5-.9-2 .7-1.3-2.3 1.6-1.4v-3L3.5 7.1l1.3-2.3 2 .7 1.5-.9z"/><circle cx="10" cy="10" r="2.4"/>',
  import: '<path d="M10 3v9.5M6.5 9l3.5 3.5L13.5 9M4 11.5V17h12v-5.5"/>',
  folderOpen:
    '<path d="M2.5 15.5v-11h5L9 6.5h6.5V9M2.5 15.5L5 9h13l-2.5 6.5z"/>',
  newDiagram:
    '<path d="M11.5 2.5H5v15h10V6zM11.5 2.5V6H15M10 9v5M7.5 11.5h5"/>',
  newProject: '<path d="M2.5 4.5h5L9 6.5h8.5v10h-15zM10 9v5M7.5 11.5h5"/>',
  rename:
    '<path d="M4 16l.8-3.5 8.7-8.7a1.9 1.9 0 012.7 2.7l-8.7 8.7zM12 5.3L14.7 8"/>',
  zoomOut: '<path d="M5 10h10"/>',
  zoomIn: '<path d="M5 10h10M10 5v10"/>',
  grid: '<path d="M4 4h12v12H4zM8 4v12M12 4v12M4 8h12M4 12h12"/>',
  snap: '<path d="M5 4v6a5 5 0 0010 0V4M5 7h3M12 7h3M8 4v6a2 2 0 004 0V4M5 4h3M12 4h3"/>',
  alignLeft:
    '<path d="M3 2.5v15"/><rect x="5.5" y="5" width="11" height="3.5" rx="1"/><rect x="5.5" y="11.5" width="7" height="3.5" rx="1"/>',
  alignCentre:
    '<path d="M10 2.5V5M10 8.5v3M10 15v2.5"/><rect x="4" y="5" width="12" height="3.5" rx="1"/><rect x="6" y="11.5" width="8" height="3.5" rx="1"/>',
  alignRight:
    '<path d="M17 2.5v15"/><rect x="3.5" y="5" width="11" height="3.5" rx="1"/><rect x="7.5" y="11.5" width="7" height="3.5" rx="1"/>',
  alignTop:
    '<path d="M2.5 3h15"/><rect x="5" y="5.5" width="3.5" height="11" rx="1"/><rect x="11.5" y="5.5" width="3.5" height="7" rx="1"/>',
  alignMiddle:
    '<path d="M2.5 10H5M8.5 10h3M15 10h2.5"/><rect x="5" y="4" width="3.5" height="12" rx="1"/><rect x="11.5" y="6" width="3.5" height="8" rx="1"/>',
  alignBottom:
    '<path d="M2.5 17h15"/><rect x="5" y="3.5" width="3.5" height="11" rx="1"/><rect x="11.5" y="7.5" width="3.5" height="7" rx="1"/>',
  distributeH:
    '<path d="M3 2.5v15M17 2.5v15"/><rect x="8" y="5.5" width="4" height="9" rx="1"/>',
  distributeV:
    '<path d="M2.5 3h15M2.5 17h15"/><rect x="5.5" y="8" width="9" height="4" rx="1"/>',
  toFront:
    '<path d="M12.5 7V3H3v9.5h4"/><rect x="7" y="7" width="10" height="10" rx="1" class="fl"/>',
  toBack:
    '<path d="M3 3h9.5v4H7v5.5H3z" class="fl"/><rect x="7" y="7" width="10" height="10" rx="1"/>',
  locked:
    '<rect x="4.5" y="9" width="11" height="8" rx="1"/><path d="M7 9V6.5a3 3 0 016 0V9"/>',
  unlocked:
    '<rect x="4.5" y="9" width="11" height="8" rx="1"/><path d="M7 9V6a3 3 0 015.9-.8"/>',
  pickColour:
    '<path d="M10 3a7 7 0 100 14c1.4 0 1.7-.9 1.2-1.8-.6-1.1.2-2.2 1.5-2.2H15a2 2 0 002-2c0-4.4-3.1-8-7-8z"/><circle cx="6.5" cy="10" r="0.9" class="fl"/><circle cx="8.3" cy="6.6" r="0.9" class="fl"/><circle cx="12.2" cy="6.6" r="0.9" class="fl"/>',
  clear: '<path d="M6 6l8 8M14 6l-8 8"/>',
  bold: '<path d="M6 4h5.2a3.2 3.2 0 010 6.4H6zM6 10.4h6a3.2 3.2 0 010 6.4H6z"/>',
  italic: '<path d="M9.2 4.4h4.8M6 15.6h4.8M11.6 4.4L8.4 15.6"/>',
  underline: '<path d="M6 4v6.5a4 4 0 008 0V4M5 17h10"/>',
  textLeft: '<path d="M3 5h14M3 10h9M3 15h12"/>',
  textCentre: '<path d="M3 5h14M5.5 10h9M4 15h12"/>',
  textRight: '<path d="M3 5h14M8 10h9M5 15h12"/>',
  delete: '<path d="M4.5 6.5h11M8 6.4V4.5h4v1.9M6.2 6.5l.8 9.5h6l.8-9.5"/>',
  duplicate:
    '<rect x="7.5" y="7.5" width="8.5" height="8.5" rx="1"/><path d="M12.5 7.5V5.5A1.5 1.5 0 0011 4H5.5A1.5 1.5 0 004 5.5V11A1.5 1.5 0 005.5 12.5H7.5"/>',
  selectInside:
    '<rect x="3" y="3" width="14" height="14" rx="1.5"/><rect x="6.5" y="6.5" width="7" height="7" rx="1"/>',
  selectAll: '<path d="M4 8V4h4M12 4h4v4M16 12v4h-4M8 16H4v-4"/>',
  copyStyle:
    '<circle cx="14.6" cy="4.8" r="2"/><path d="M13.2 6.2L6.2 13.2M5.2 14.2L3.6 16.6l2.8-1"/>',
  pasteStyle:
    '<rect x="5.5" y="5" width="9" height="11" rx="1"/><path d="M8 5V3.8h4V5"/><rect x="7.8" y="8.5" width="4.4" height="3.5" rx=".4" class="fl"/>',
  editor: '<rect x="2.5" y="4" width="15" height="12" rx="1"/><path d="M7 4v12m6-12v12"/>',
  canvas: '<path d="M3.5 7V3.5H7m6 0h3.5V7m0 6v3.5H13m-6 0H3.5V13"/><circle cx="10" cy="10" r="1"/>',
  files: '<path d="M6 4V2.5h5.5L16 7v8h-2.5M11.5 2.5V7H16M4 5h5.5l4 4v8.5H4zM9.5 5v4h4"/>',
  library: '<rect x="2.5" y="4" width="15" height="12" rx="1"/><path d="M8 4v12M4.5 7h1.5m-1.5 3H6"/>',
  properties: '<rect x="2.5" y="4" width="15" height="12" rx="1"/><path d="M12 4v12m2-9h1.5M14 10h1.5"/>',
  toolbar: '<rect x="2.5" y="3.5" width="15" height="13" rx="1"/><rect x="5.5" y="11" width="9" height="3" rx="1.5"/>',
  status: '<rect x="2.5" y="3.5" width="15" height="13" rx="1"/><rect x="4.5" y="5.5" width="7.5" height="3.5" rx="1.75"/><path d="M7 12.5h6m-3-1.5v3"/>',
  layoutReset: '<path d="M4 3.5v4h4M4.6 7.3A6.6 6.6 0 1 1 4.3 13"/><rect x="7.5" y="8.5" width="6.5" height="4.5" rx=".7"/><path d="M10 8.5V13"/>',
  save: '<path d="M4 3.5h9l3 3v10H4zM7 3.5v4h5v-4M7 16.5v-5h6v5"/>',
  libraryFolder: '<path d="M3 5h5l1.5 2H17v9H3zM6 10h8m-8 3h8"/>',
  clock: '<circle cx="10" cy="10" r="6.5"/><path d="M10 6v4l2.5 1.5"/>',
  keys: '<rect x="2.5" y="5" width="15" height="10" rx="1.5"/><path d="M6 8h1m2.5 0h1m2.5 0h1M6 11h1m2.5 0h5"/>',
  info: '<circle cx="10" cy="10" r="6.5"/><path d="M10 9.5V13M10 7v.1"/>',
  person: '<circle cx="10" cy="6.5" r="2.8"/><path d="M4.5 16v-1a5.5 3.5 0 0111 0v1"/>',
  search: '<circle cx="8.5" cy="8.5" r="4.3"/><path d="m12 12 4 4"/>',
  measure: '<path d="m3.5 12.5 9-9 4 4-9 9zM8 8l2 2m.5-4.5 2 2m-7 3 2 2"/>',
  fit: '<path d="M3.5 7V3.5H7m6 0h3.5V7m0 6v3.5H13m-6 0H3.5V13"/><rect x="7" y="7" width="6" height="6" rx=".7"/>',
  fitSelection: '<path d="M3.5 7V3.5H7m6 0h3.5V7m0 6v3.5H13m-6 0H3.5V13"/><rect x="8" y="8" width="4" height="4" rx=".6" class="fl"/>',
  magnify: '<circle cx="8.5" cy="8.5" r="4.8"/><path d="m12 12 4 4M6.5 8.5h4m-2-2v4"/>',
  warn: '<path d="M9.1 3.7a1 1 0 0 1 1.8 0l6.3 11a1 1 0 0 1-.9 1.5H3.7a1 1 0 0 1-.9-1.5zM10 8v3.5m0 2v.1"/>',
  error: '<circle cx="10" cy="10" r="6.5"/><path d="M10 6.5v4m0 2.5v.1"/>',
  check: '<path d="m4.5 10 3.5 3.5L15.5 6"/>',
};
const CTX = [
  [
    "Edit",
    [
      ["delete", "Delete", 0],
      ["duplicate", "Duplicate", 0],
      ["locked", "Lock", 0],
    ],
  ],
  [
    "Select",
    [
      ["selectInside", "Select inside", 1],
      ["selectAll", "Select all", 0],
    ],
  ],
  [
    "Align",
    [
      ["alignLeft", "Align left", 1],
      ["alignCentre", "Align centre", 1],
      ["alignRight", "Align right", 1],
      ["alignTop", "Align top", 1],
      ["alignMiddle", "Align middle", 1],
      ["alignBottom", "Align bottom", 1],
    ],
  ],
  [
    "Arrange",
    [
      ["distributeH", "Distribute horizontally", 1],
      ["distributeV", "Distribute vertically", 1],
      ["toFront", "Bring to front", 1],
      ["toBack", "Send to back", 0],
    ],
  ],
  [
    "Style",
    [
      ["copyStyle", "Copy style", 0],
      ["pasteStyle", "Paste style", 1],
    ],
  ],
];
const ICON_GROUPS = [
  [
    "Toolbar",
    [
      ["select", "Select"],
      ["hand", "Hand"],
      ["rect", "Rectangle"],
      ["ellipse", "Ellipse"],
      ["line", "Line"],
      ["arrow", "Arrow"],
      ["text", "Text"],
      ["frame", "Frame"],
      ["image", "Image"],
    ],
  ],
  [
    "File pill, start screen and landing pages",
    [
      ["home", "Home"],
      ["undo", "Undo"],
      ["redo", "Redo"],
      ["export", "Export"],
      ["gear", "Preferences"],
      ["import", "Import"],
      ["folderOpen", "Open folder"],
      ["newDiagram", "New diagram"],
      ["newProject", "New project"],
      ["rename", "Rename"],
    ],
  ],
  [
    "Status pill",
    [
      ["zoomOut", "Zoom out"],
      ["zoomIn", "Zoom in"],
      ["grid", "Grid"],
      ["snap", "Snap to grid"],
    ],
  ],
  [
    "Context menu",
    CTX.map(([g, items]) => {
      const rows = items.map(([k, n]) => [k, n]);
      if (g == "Edit") rows.push(["unlocked", "Unlocked"]);
      if (g == "Style") rows.push(["pickColour", "Pick colour"], ["clear", "Clear"]);
      return [g, rows];
    }),
  ],
  [
    "Properties",
    [
      ["bold", "Bold"],
      ["italic", "Italic"],
      ["underline", "Underline"],
      ["textLeft", "Text align left"],
      ["textCentre", "Text align centre"],
      ["textRight", "Text align right"],
    ],
  ],
];
const ui = (n) => icon("ic-sm", "0 0 20 20", UI[n]);
const preferenceIcon = (name, compact = false) => `<span class="pref-icon${compact ? " compact" : ""}" aria-hidden="true">${ui(name)}</span>`;
const preferenceIconGroups = [
  ["Navigation", [
    ["gear", "Preferences"], ["editor", "Editor", true], ["canvas", "Canvas", true], ["files", "Files", true],
    ["keys", "Shortcuts", true], ["info", "About DrawIt", true], ["person", "Developer", true],
  ]],
  ["Editor", [
    ["library", "Library panel"], ["properties", "Properties panel"], ["toolbar", "Toolbar"],
    ["status", "Status pill"], ["layoutReset", "Panel sizes and toolbar position"],
  ]],
  ["Canvas", [
    ["grid", "Show grid"], ["snap", "Snap to grid"], ["measure", "Grid spacing"], ["hand", "Pan"], ["magnify", "Zoom"],
  ]],
  ["Files", [
    ["libraryFolder", "DrawIt library"], ["folderOpen", "Folders opened directly"], ["clock", "Reopen last project or folder"], ["home", "Show start screen"],
  ]],
  ["Shortcuts", [
    ["search", "Search actions or keys"], ...ICON_GROUPS[0][1],
    ["undo", "Undo"], ["redo", "Redo"], ["duplicate", "Duplicate"], ["delete", "Delete"],
    ["fit", "Zoom to fit"], ["fitSelection", "Zoom to selection"], ["zoomIn", "Zoom in"], ["zoomOut", "Zoom out"],
    ["grid", "Grid"], ["snap", "Snap"], ["library", "Toggle library panel"], ["save", "Save"], ["gear", "Preferences"],
  ]],
  ["Alerts", [
    ["warn", "Warning"], ["error", "Error"], ["check", "Completed action"], ["clear", "Dismiss alert"],
  ]],
];
const preferencesIconSheet = () => `<div class="page pref-icon-sheet">${preferenceIconGroups.map(([title, items]) =>
  `<section><h3 class="sec">${title}</h3><ul>${items.map(([mark, label, compact]) => `<li>${preferenceIcon(mark, compact)}<span>${label}</span></li>`).join("")}</ul></section>`
).join("")}</div>`;
const iconCell = (k, n, tool) =>
  `<div class="icell"><span class="ibox">${tool ? icon("ic-tool", "0 0 20 20", UI[k]) : ui(k)}</span><span class="name">${n}</span></div>`;
const iconGrid = (list, tool) =>
  `<div class="isheet">${list.map(([k, n]) => iconCell(k, n, tool)).join("")}</div>`;
const iconSheet = ({ includeContext = false } = {}) =>
  `<div class="body"><div class="page">${ICON_GROUPS.filter(([heading]) => includeContext || heading !== "Context menu").map(([h, list]) => {
    const nested = Array.isArray(list[0][1]);
    const body = nested
      ? list.map(([g, items]) => `<h4>${g}</h4>${iconGrid(items)}`).join("")
      : iconGrid(list, h == "Toolbar");
    return `<h3 class="sec">${h}</h3>${body}`;
  }).join("")}</div></div>`;
const btn = (t, c = "", off = false) =>
  `<button class="btn${c && c !== "secondary" ? " " + c : ""}"${off ? " disabled" : ""}>${t}</button>`;
const ibtn = (k, t, c = "") =>
  `<button class="btn ib ${c}">${ui(k)}<span>${t}</span></button>`;
const nodesMark =
  `<span class="mk"><svg viewBox="0 0 16 16"><circle cx="4" cy="4.5" r="1.7" fill="currentColor"/><circle cx="12" cy="4.5" r="1.7" fill="currentColor"/><circle cx="8" cy="12" r="1.7" fill="currentColor"/><path d="M5.4 5.6L7.1 10.6M10.6 5.6L8.9 10.6M5.7 4.5h4.6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg></span>`;
const nodesHero =
  `<span class="mk mk-hero"><svg viewBox="0 0 16 16"><circle cx="4" cy="4.5" r="1.7" fill="currentColor"/><circle cx="12" cy="4.5" r="1.7" fill="currentColor"/><circle cx="8" cy="12" r="1.7" fill="currentColor"/><path d="M5.4 5.6L7.1 10.6M10.6 5.6L8.9 10.6M5.7 4.5h4.6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg></span>`;
const bar = (r = "", brand = `<button class="brand" type="button">${nodesMark}DrawIt</button>`) =>
  `<div class="bar">${brand}<span class="sp"></span>${r}</div>`;
const nav =
  ibtn("import", "Import") +
  ibtn("folderOpen", "Open folder") +
  ibtn("gear", "Preferences");
const crumbsHtml = (a) =>
  a.map((x, i) => (i == a.length - 1 ? `<b>${x}</b>` : `${x} ›`)).join(" ");
const pcard = (n, c, m, t) =>
  `<div class="card"><div class="th">${thumb(t)}</div><div class="cm"><b>${n}</b><span class="mnu">⋯</span></div><div class="meta">${c} diagrams · ${m}</div></div>`;
const dcard = (n, m, t, o = {}) =>
  `<div class="card">${o.menu ? '<div class="menu"><div>Rename</div><div>Move to project…</div><div class="d">Delete</div></div>' : ""}<div class="th ${o.k == "load" || o.k == "bad" ? o.k : ""}" ${o.k == "bad" ? 'title="line 12, column 5: unexpected end of node"' : ""}>${o.k == "load" ? '<span class="meta">Drawing…</span>' : o.k == "bad" ? fi() + '<span class="msg">Can\'t open this file</span>' : o.k == "big" ? fi() + '<span class="meta">Too large to preview</span>' : thumb(t)}</div><div class="cm"><b>${n}</b>${o.nomenu ? "" : `<span class="mnu ${o.menu ? "on" : ""}">⋯</span>`}</div><div class="meta">${m}</div></div>`;
const dlg = (t, body, foot, under = "", extra = "") =>
  under +
  `<div class="scrim"><div class="sheet${extra ? " " + extra : ""}"><div class="hd">${t}</div><div class="bd">${body}</div><div class="ft">${foot}</div></div></div>`;
const menuPop = `<div class="menu"><div>Rename</div><div>Move to project…</div><div class="d">Delete</div></div>`;
const lrow = (name, meta, o = {}) =>
  `<div class="lrow">${o.menu ? menuPop : ""}<span class="ln">${name}</span><span class="meta${o.bad ? " bad" : ""}">${meta}</span>${o.plain ? "" : `<span class="mnu${o.menu ? " on" : ""}">⋯</span>`}</div>`;
const projectList = () =>
  `<div class="rows">${lrow("Home network", "5 diagrams · Today", { menu: 1 })}${lrow("Client pitch", "2 diagrams · Yesterday")}${lrow("Payments platform", "7 diagrams · Mon")}${lrow("Drafts", "2 diagrams · Today")}<div class="lrow add">+ New project</div></div>`;
const recentList = () =>
  `<h3 class="sec">Recent</h3><div class="rows">${lrow("network", "Home network", { plain: 1 })}${lrow("checkout-flow", "Payments platform", { plain: 1 })}${lrow("pitch-arch", "Client pitch", { plain: 1 })}${lrow("Untitled 2", "Drafts", { plain: 1 })}</div>`;
const diagramList = () =>
  `<div class="rows">${lrow("network", "Today 10:42", { menu: 1 })}${lrow("vlans", "Drawing…")}${lrow("wifi-plan", "Mon")}${lrow("broken", "Can’t open this file", { bad: 1 })}${lrow("rack-photo-wall", "Too large to preview")}<div class="lrow add">+ New diagram</div></div>`;
const projectsHead =
  `<div class="head"><h2>Projects</h2>${ibtn("newDiagram", "New diagram")}${ibtn("newProject", "New project", "primary")}</div>`;
const home = (o = {}) => {
  const projects = o.first
    ? `<div class="grid">${pcard("Home network", 0, "Today", 0)}<div class="card add">+ New project</div></div>`
    : o.list
      ? projectList()
      : `<div class="grid">${pcard("Home network", 5, "Today", 0)}${pcard("Client pitch", 2, "Yesterday", 1)}${pcard("Payments platform", 7, "Mon", 2)}${pcard("Drafts", 2, "Today", 3)}<div class="card add">+ New project</div></div>`;
  const recent = o.first
    ? ""
    : o.list
      ? recentList()
      : `<h3 class="sec">Recent</h3><div class="grid">${dcard("network", "Home network", 0, { nomenu: 1 })}${dcard("checkout-flow", "Payments platform", 2, { nomenu: 1 })}${dcard("pitch-arch", "Client pitch", 1, { nomenu: 1 })}${dcard("Untitled 2", "Drafts", 3, { nomenu: 1 })}</div>`;
  return bar(nav) + projectsHead + `<div class="body"><div class="page">${projects}${recent}</div></div>`;
};
const opt = (on, t) =>
  `<div class="opt"><span class="radio ${on ? "on" : ""}"></span><span>${t}</span></div>`;
const cb = (on, t) =>
  `<div class="opt"><span class="chk ${on ? "on" : ""}"></span><span>${t}</span></div>`;
const seg = (a, on) =>
  `<span class="seg">${a.map((x, i) => `<span class="${i == on ? "on" : ""}">${x}</span>`).join("")}</span>`;

/* editor pieces */
const SH = {
  rect: '<rect x="3" y="5" width="28" height="16" rx="1"/>',
  ellipse: '<ellipse cx="17" cy="13" rx="14" ry="9"/>',
  rounded: '<rect x="3" y="5" width="28" height="16" rx="6"/>',
  diamond: '<path d="M17 2l14 11-14 11L3 13z"/>',
  triangle: '<path d="M17 3l14 20H3z"/>',
  hexagon: '<path d="M8 3h18l5 10-5 10H8L3 13z"/>',
  star: '<path d="M17 2l4.2 8.4 9.8 1-7 6.4 2.1 9.2L17 21.4l-9.1 5.6 2.1-9.2-7-6.4 9.8-1z"/>',
  callout: '<path d="M3 4h28v14H16l-5 5v-5H3z"/>',
  process:
    '<rect x="3" y="6" width="28" height="14"/><path d="M8 6v14M26 6v14"/>',
  decision: '<path d="M17 2l14 11-14 11L3 13z"/>',
  terminator: '<rect x="3" y="6" width="28" height="14" rx="7"/>',
  data: '<path d="M8 5h23l-6 16H3z"/>',
  document: '<path d="M3 4h28v15c-5-3-10 3-14 0s-9 3-14 0z"/>',
  arrow: '<path d="M3 9h16V4l12 9-12 9v-5H3z"/>',
  server:
    '<rect x="3" y="3" width="28" height="8" rx="1"/><rect x="3" y="14" width="28" height="8" rx="1"/><circle cx="8" cy="7" r=".8"/><circle cx="8" cy="18" r=".8"/>',
  database:
    '<ellipse cx="17" cy="6" rx="14" ry="3.5"/><path d="M3 6v14c0 2 6.3 3.5 14 3.5s14-1.5 14-3.5V6"/><path d="M3 13c0 2 6.3 3.5 14 3.5s14-1.5 14-3.5"/>',
  cloud: '<path d="M8 21a5 5 0 010-10 8 8 0 0115-2 6 6 0 013 12z"/>',
  user: '<circle cx="17" cy="7.5" r="4.2"/><path d="M3 23.5c0-6.4 6-9.5 14-9.5s14 3.1 14 9.5z"/>',
  browser:
    '<rect x="3" y="4" width="28" height="18" rx="2"/><path d="M3 9h28"/><circle cx="7" cy="6.5" r=".7"/>',
  router:
    '<rect x="3" y="12" width="28" height="9" rx="2"/><path d="M9 12V6M17 12V4M25 12V6"/>',
  container:
    '<rect x="3" y="4" width="28" height="18"/><rect x="9" y="9" width="16" height="8"/>',
  select: '<path d="M8 3.5l18 10-8 1.4-4 6.6z"/>',
  hand: '<path d="M9 14V7.2a1.8 1.8 0 013.6 0V12M12.6 12V5.4a1.8 1.8 0 013.6 0V12M16.2 12V6.4a1.8 1.8 0 013.6 0V12.4M19.8 12.6V9a1.8 1.8 0 03.6 0v7.2c0 4.4-3.2 7-7.6 7-3.2 0-5.2-1.4-7-4.2L4.2 14a1.8 1.8 0 013-2l1.4 1.6"/>',
  line: '<path d="M3 22L31 4"/>',
  arrowl: '<path d="M3 22L31 4M22 4h9v9"/>',
  text: '<path d="M3 8V4h28v4M17 4v18M10 22h14"/>',
  frame: '<path d="M9 3v20M25 3v20M3 8h28M3 18h28"/>',
  image:
    '<rect x="3" y="4" width="28" height="18" rx="2"/><circle cx="10" cy="10" r="2"/><path d="M4.5 20l8-7 5.5 4.5 4-3.2 8.5 5.2"/>',
};
const SHAPE_GROUPS = [
  [
    "Basic",
    [
      ["rect", "Rectangle"],
      ["ellipse", "Ellipse"],
      ["rounded", "Rounded"],
      ["diamond", "Diamond"],
      ["triangle", "Triangle"],
      ["hexagon", "Hexagon"],
      ["star", "Star"],
      ["callout", "Callout"],
    ],
  ],
  [
    "Flowchart",
    [
      ["process", "Process"],
      ["decision", "Decision"],
      ["terminator", "Terminator"],
      ["data", "Data"],
      ["document", "Document"],
      ["arrow", "Arrow"],
    ],
  ],
  [
    "Architecture",
    [
      ["server", "Server"],
      ["database", "Database"],
      ["cloud", "Cloud"],
      ["user", "User"],
      ["browser", "Browser"],
      ["router", "Router"],
      ["container", "Container"],
    ],
  ],
];
const tile = (k, name, on) =>
  `<div class="tile${on ? " on" : ""}" title="${name}">${icon("ic-tile", "0 0 34 26", SH[k])}</div>`;
const group = (h, items, armed) =>
  `<h4>${h}</h4><div class="tiles">${items.map(([k, n]) => tile(k, n, k == armed)).join("")}</div>`;
const T = (n) => `<span class="t">${ui(n)}</span>`;
const shapesBody = (o = {}) => {
  const q = (o.query || "").toLowerCase();
  const groups = SHAPE_GROUPS.map(([h, items]) => {
    const hit = q ? items.filter(([, n]) => n.toLowerCase().includes(q)) : items;
    return hit.length ? group(h, hit, o.armed) : "";
  }).join("");
  return (
    field(q ? { value: o.query } : { placeholder: "Search shapes" }) +
    (groups || `<div class="aside">No shapes</div>`)
  );
};
const CONNECTOR_GROUPS = [
  [
    "Straight",
    [
      ["Line", '<path d="M3 13H31"/>'],
      ["Arrow", '<path d="M3 13H22"/><polygon class="fl" points="31,13 22,9 22,17"/>'],
      ["Both ends", '<polygon class="fl" points="3,13 12,9 12,17"/><path d="M12 13H22"/><polygon class="fl" points="31,13 22,9 22,17"/>'],
      ["Open", '<path d="M3 13H22"/><path d="M22 8L31 13L22 18"/>'],
      ["Dot", '<path d="M3 13H24"/><circle class="fl" cx="28.4" cy="13" r="2.6"/>'],
      ["Dot and arrow", '<circle class="fl" cx="5.6" cy="13" r="2.6"/><path d="M9.2 13H22"/><polygon class="fl" points="31,13 22,9 22,17"/>'],
    ],
  ],
  [
    "Elbow",
    [
      ["Elbow", '<path d="M3 4H31V23"/>'],
      ["Elbow arrow", '<path d="M3 4H26.5V14"/><polygon class="fl" points="26.5,23 22,14 31,14"/>'],
      ["Elbow, both ends", '<polygon class="fl" points="3,4 12,0.4 12,7.6"/><path d="M12 4H26.5V14"/><polygon class="fl" points="26.5,23 22,14 31,14"/>'],
      ["Elbow, open", '<path d="M3 4H26V15"/><path d="M21 15L26 23L31 15"/>'],
      ["Elbow, dot", '<path d="M3 4H28.6V18"/><circle class="fl" cx="28.6" cy="21.2" r="2.4"/>'],
      ["Elbow, dot and arrow", '<circle class="fl" cx="5.4" cy="4" r="2.4"/><path d="M8.4 4H26.5V14"/><polygon class="fl" points="26.5,23 22,14 31,14"/>'],
    ],
  ],
];
const ctile = (name, markup) =>
  `<div class="tile" title="${name}">${icon("ic-tile", "0 0 34 26", markup)}</div>`;
const connectorsBody = (o = {}) => {
  const q = (o.query || "").toLowerCase();
  const groups = CONNECTOR_GROUPS.map(([h, items]) => {
    const hit = q ? items.filter(([n]) => n.toLowerCase().includes(q)) : items;
    return hit.length ? `<h4>${h}</h4><div class="tiles">${hit.map(([n, m]) => ctile(n, m)).join("")}</div>` : "";
  }).join("");
  return field(q ? { value: o.query } : { placeholder: "Search connectors" }) + (groups || `<div class="aside">No connectors</div>`);
};
const shapeCell = (item) =>
  `<div class="icell"><span class="ibox shape"><svg class="glyph" viewBox="${item.viewBox}">${item.svg}</svg></span><span><span class="name">${item.name}</span>${item.note ? `<span class="alias">${item.note}</span>` : ""}</span></div>`;
const shapeSheet = () => {
  const groups = [];
  for (const item of globalThis.SHAPE_CATALOGUE) {
    const last = groups.at(-1);
    if (!last || last.category !== item.category) groups.push({ category: item.category, items: [item] });
    else last.items.push(item);
  }
  return `<div class="body"><div class="page">${groups
    .map((g) => `<h3 class="sec">${g.category}</h3><div class="isheet">${g.items.map(shapeCell).join("")}</div>`)
    .join("")}</div></div>`;
};
const connectorSheet = () =>
  `<div class="body"><div class="page">${CONNECTOR_GROUPS.map(
    ([h, items]) =>
      `<h3 class="sec">${h}</h3><div class="isheet">${items.map(([n, m]) => `<div class="icell"><span class="ibox shape">${icon("ic-tile", "0 0 34 26", m)}</span><span class="name">${n}</span></div>`).join("")}</div>`,
  ).join("")}</div></div>`;
const outlineBody = (o = {}) =>
  o.empty
    ? `<div class="aside">No elements</div>`
    : `<div class="ol"><div class="or on">Router</div><div class="or">Switch</div><div class="or">NAS</div><div class="or">Core rack</div><div class="or">e1</div><div class="or">e2</div><div class="or">img1</div></div>`;
const libTabs = (names, on) =>
  `<div class="ltabs">${names.map((n) => `<span class="${n == on ? "on" : ""}">${n}</span>`).join("")}</div>`;
const lib = (o) => {
  const tab = o.tab || "Shapes";
  const names = o.tabs || ["Shapes", "Connectors", "Outline"];
  const body =
    tab == "Outline" ? outlineBody(o) : tab == "Connectors" ? connectorsBody(o) : shapesBody(o);
  return `<div class="lib ${o.libWide ? "wide" : ""} ${o.min ? "min" : ""}"><div class="in">${libTabs(names, tab)}${body}</div><div class="resizer ${o.drag == "lib" ? "on" : ""}"></div>${o.drag == "lib" ? '<span class="hint hint-edge">Library 300 px (180 to 360)</span>' : ""}</div>`;
};
const PROP_TITLE = {
  alignLeft: "Align left",
  alignCentre: "Align centre",
  alignRight: "Align right",
  alignTop: "Align top",
  alignMiddle: "Align middle",
  alignBottom: "Align bottom",
  distributeH: "Distribute horizontally",
  distributeV: "Distribute vertically",
  toFront: "Bring to front",
  toBack: "Send to back",
  unlocked: "Lock",
  locked: "Unlock",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  textLeft: "Align left",
  textCentre: "Align centre",
  textRight: "Align right",
  pickColour: "Pick colour",
  clear: "Clear",
};
const propTool = (n, state) =>
  `<span class="t${state ? " " + state : ""}" title="${PROP_TITLE[n]}">${ui(n)}</span>`;
const iconRow = (html) => `<div class="irow">${html}</div>`;
const step = `<span class="step"><span class="up"></span><span class="dn"></span></span>`;
const propRow = (label, inner) => `<div class="f1"><i>${label}</i>${inner}</div>`;
const numBox = (value, o = {}) =>
  `<div class="box pad-${o.clear ? "2" : "1"}${o.off ? " off" : ""}"><b>${value}</b><span class="end">${o.clear ? propTool("clear") : ""}${step}</span></div>`;
const colourBox = (value, o = {}) =>
  `<div class="box pad-${o.clear ? "2" : "1"}"><b>${value}</b><span class="end">${o.clear ? propTool("clear") : ""}${propTool("pickColour")}</span></div>`;
const menuBox = (value) => `<div class="box dd"><b>${value}</b></div>`;
const arrangePlates = (o) => {
  const align = ["alignLeft", "alignCentre", "alignRight", "alignTop", "alignMiddle", "alignBottom"]
    .map((k) => propTool(k, o.align ? "" : "off"))
    .join("");
  const order = ["distributeH", "distributeV", "toFront", "toBack"]
    .map((k) => propTool(k, o[k] ? "" : "off"))
    .join("");
  return `<h4>Align</h4>${iconRow(align)}<h4>Order</h4>${iconRow(order + propTool(o.locked ? "locked" : "unlocked", o.locked ? "on" : ""))}`;
};
const geoBoxes = (x, y, wh) => {
  const cells = [propRow("X", numBox(x)), propRow("Y", numBox(y))];
  if (wh) cells.push(propRow("W", numBox(wh.w)), propRow("H", numBox(wh.h, { off: wh.off })));
  return `<div class="geo">${cells.join("")}</div>`;
};
const styleToggles = () =>
  iconRow(["bold", "italic", "underline"].map((k) => propTool(k)).join(""));
const textAlign = (which) =>
  iconRow(
    [
      ["textLeft", "left"],
      ["textCentre", "centre"],
      ["textRight", "right"],
    ]
      .map(([k, n]) => propTool(k, n == which ? "on" : ""))
      .join(""),
  );
const textBlock = (o) =>
  `<h4>Text</h4>${propRow("Font", menuBox(o.font || "Inter"))}${propRow("Size", numBox(o.size || "14"))}${propRow("Style", styleToggles())}${propRow("Colour", colourBox(o.colour || "#1a1a1a"))}${propRow("Align", textAlign(o.align || "centre"))}${propRow("Line height", numBox(o.leading || "24"))}`;
const shadowBlock = (v) =>
  `<h4>Shadow</h4><div class="nums">${propRow("X", numBox(v ? v.x : ""))}${propRow("Y", numBox(v ? v.y : ""))}${propRow("Blur", numBox(v ? v.blur : ""))}</div>${propRow("Colour", colourBox(v ? v.colour : "none", { clear: !!v }))}`;
const fillBlock = (fill, clear) =>
  `${propRow("Fill", colourBox(fill, { clear }))}${propRow("Opacity", numBox("1"))}`;
const strokeBlock = (o) =>
  `${propRow("Stroke", colourBox(o.stroke, { clear: o.strokeClear }))}${propRow("Line width", numBox(o.width || "2"))}${o.dash == null ? "" : propRow("Dash", seg(["Solid", "Dashed", "Dotted"], o.dash))}${o.radius == null ? "" : propRow("Radius", numBox(o.radius, { clear: o.radiusClear }))}`;
const oneSelection = { distributeH: 0, distributeV: 0, toFront: 0, toBack: 1 };
const canvasProps = () =>
  `<p class="none">Nothing selected</p><h4>Canvas</h4>${propRow("Grid", `<div class="box"><b>On</b></div>`)}${propRow("Snap", `<div class="box"><b>On</b></div>`)}${propRow("Grid size", numBox("8"))}`;
const elementProps = (kind) => {
  const head = arrangePlates(oneSelection);
  if (kind == "shape")
    return `${head}${geoBoxes("80", "200", { w: "140", h: "80" })}${fillBlock("none")}${strokeBlock({ stroke: "#1a1a1a", strokeClear: 1, dash: 0 })}${shadowBlock()}`;
  if (kind == "text")
    return `${head}${geoBoxes("256", "268", { w: "160", h: "48", off: 1 })}${fillBlock("none")}${strokeBlock({ stroke: "none", dash: 0, radius: "0" })}${shadowBlock()}${textBlock({ align: "left" })}`;
  if (kind == "edge")
    return `${head}${geoBoxes("260", "152")}${propRow("Route", seg(["Straight", "Elbow"], 1))}${propRow("Start head", menuBox("None"))}${propRow("End head", menuBox("Arrow"))}${propRow("Opacity", numBox("1"))}${strokeBlock({ stroke: "#1a1a1a", strokeClear: 1, dash: 1 })}${shadowBlock()}${textBlock({ align: "centre" })}`;
  if (kind == "image")
    return `${head}${geoBoxes("600", "24", { w: "80", h: "40" })}${propRow("Opacity", numBox("1"))}${strokeBlock({ stroke: "none", dash: 0 })}${shadowBlock({ x: "0", y: "4", blur: "12", colour: "#1a1a1a" })}`;
  if (kind == "frame")
    return `${head}${geoBoxes("240", "260", { w: "420", h: "200" })}${fillBlock("none")}${strokeBlock({ stroke: "#1a1a1a", strokeClear: 1, dash: 0, radius: "0" })}${shadowBlock()}${textBlock({ size: "12", align: "left" })}`;
  const radius = kind == "rect" ? { radius: "8", radiusClear: 1 } : {};
  return `${head}${geoBoxes("120", "150", { w: "140", h: "64" })}${fillBlock("none")}${strokeBlock({ stroke: "#1a1a1a", strokeClear: 1, dash: 0, ...radius })}${shadowBlock()}${textBlock({})}`;
};
const props = (kind, o = {}) => {
  const body = kind == "empty" ? canvasProps() : elementProps(kind || "node");
  return `<div class="sty${o.min ? " min" : ""}"><div class="in">${body}</div><div class="resizer"></div></div>`;
};
const filePill = (state, name) =>
  `<div class="pill at-tr"><span class="t">${ui("home")}</span><span class="txt name"><b>${name || "network"}</b></span><span class="txt state${state.startsWith("Not") ? " dirty" : ""}">${state}</span><span class="sep"></span>${T("undo")}${T("redo")}<span class="sep"></span>${T("export")}<span class="sep"></span>${T("gear")}</div>`;
const coordMark = (kind) => {
  if (kind == "letters")
    return '<span class="coords"><span><i>x</i>412</span><span><i>y</i>188</span></span>';
  if (kind == "pair")
    return '<span class="coords pair"><b>412</b><i>×</i><b>188</b></span>';
  if (kind == "fields")
    return '<span class="coords fields"><i>X</i><b>412</b><i>Y</i><b>188</b></span>';
  return '<span class="coords"><span><i>x</i>412</span><span><i>y</i>188</span></span>';
};
const statusPill = (mode, kind, flags) => {
  if (mode == "none") return "";
  const gridOn = !flags || flags.grid != 0;
  const snapOn = !flags || flags.snap != 0;
  const zoom = `<span class="t narrow">${ui("zoomOut")}</span><span class="readout zoom">100%</span><span class="t narrow">${ui("zoomIn")}</span>`;
  const toggles = `<span class="t icon${gridOn ? " on" : ""}">${ui("grid")}</span><span class="t icon${snapOn ? " on" : ""}">${ui("snap")}</span>`;
  const sep = '<span class="sep"></span>';
  if (mode != "full")
    return `<div class="pill at-tl">${zoom}${sep}${toggles}</div>`;
  if (kind == "end")
    return `<div class="pill at-tl">${zoom}${sep}${toggles}${sep}${coordMark("letters")}</div>`;
  return `<div class="pill at-tl">${zoom}${sep}${coordMark(kind)}${sep}${toggles}</div>`;
};
const tbTools = [
  "select",
  "hand",
  "rect",
  "ellipse",
  "line",
  "arrow",
  "text",
  "frame",
  "image",
];
const toolIcon = (n) => icon("ic-tool", "0 0 20 20", UI[n]);
const toolbar = (pos, grab, on = 0) =>
  `<div class="pill ${pos}"><span class="grip ${grab ? "on" : ""}"></span><span class="sep"></span>${tbTools.map((k, i) => `<span class="t tool ${i == on ? "on" : ""}">${toolIcon(k)}</span>${i == 1 || i == 3 || i == 5 ? '<span class="sep"></span>' : ""}`).join("")}</div>`;
const ctxIcon = (k, name, off) =>
  `<span class="t${off ? " off" : ""}" title="${name}">${ui(k)}</span>`;
const contextMenu = `<div class="cmenu">${CTX.map(
  ([title, items]) =>
    `<div class="grp"><div class="gl">${title}</div><div class="arr">${items.map(([k, name, off]) => ctxIcon(k, name, off)).join("")}</div></div>`,
).join('<div class="rule"></div>')}</div>`;
const handles = (x, y, w, h) =>
  [[x, y], [x + w / 2, y], [x + w, y], [x, y + h / 2], [x + w, y + h / 2], [x, y + h], [x + w / 2, y + h], [x + w, y + h]]
    .map(([hx, hy]) => `<rect class="d-handle" x="${hx - 3.5}" y="${hy - 3.5}" width="7" height="7"/>`)
    .join("");
const diagram = (kind) => {
  const base = `<rect class="d-shape" x="120" y="150" width="140" height="64" rx="6"/><rect class="d-shape" x="380" y="120" width="140" height="64" rx="6"/><rect class="d-shape" x="260" y="300" width="140" height="64" rx="6"/><line class="d-line" x1="260" y1="182" x2="380" y2="152"/><line class="d-line" x1="330" y1="300" x2="440" y2="184"/><text class="d-text" x="160" y="187">Router</text><text class="d-text" x="420" y="157">Switch</text><text class="d-text" x="300" y="337">NAS</text>`;
  const extra =
    kind == "text" ? `<rect class="d-shape" x="256" y="268" width="160" height="48" rx="0"/><text class="d-text" x="268" y="296">Core rack</text>`
    : kind == "image" ? `<rect class="d-image" x="600" y="24" width="80" height="40" rx="2"/><path class="d-line" d="M608 56l18-16 12 10 8-6 22 14"/>`
    : kind == "frame" ? `<rect class="d-frame" x="96" y="96" width="448" height="292" rx="0"/><text class="d-text" x="108" y="116">Rack</text>`
    : "";
  const mark =
    kind == "node" || kind == "rect" || kind == "shape" ? `<rect class="d-sel" x="120" y="150" width="140" height="64" rx="6"/>${handles(120, 150, 140, 64)}`
    : kind == "text" ? `<rect class="d-sel" x="256" y="268" width="160" height="48"/>${handles(256, 268, 160, 48)}`
    : kind == "edge" ? `<line class="d-sel" x1="330" y1="300" x2="440" y2="184"/><circle class="d-handle" cx="330" cy="300" r="4.5"/><circle class="d-handle" cx="440" cy="184" r="4.5"/>`
    : kind == "frame" ? `<rect class="d-sel" x="96" y="96" width="448" height="292"/>${handles(96, 96, 448, 292)}`
    : kind == "image" ? `<rect class="d-sel" x="600" y="24" width="80" height="40" rx="2"/>${handles(600, 24, 80, 40)}`
    : "";
  return `<svg class="d" viewBox="0 0 700 520" preserveAspectRatio="xMidYMid meet">${base}${extra}${mark}</svg>`;
};
const editor = (o = {}) =>
  [
    o.noPanels || o.noLib ? "" : lib(o),
    `<div class="cv">${diagram(o.panel)}${filePill(o.state || "✓ Saved")}${statusPill(o.status || "full", o.coords)}${o.noToolbar ? "" : toolbar(o.tb || "at-bc", o.grab)}${o.extra || ""}</div>`,
    o.noPanels || o.noProps ? "" : props(o.panel || "node", o),
  ].join("");
const exportDlg = (scale, err, unsupported) =>
  dlg(
    "Export",
    `<div class="export"><div class="opts"><div class="cap">What</div>${opt(1, "Whole canvas")}${opt(0, "Selection")}${opt(0, "Frame: Overview")}<div class="cap">Format</div>${seg(["SVG", "PNG"], 1)}<div class="cap">Scale</div>${seg(["1x", "2x", "3x"], scale)}${cb(1, "Transparent background")}</div><div class="side"><div class="pv">${thumb(0, "thumb-preview")}</div><div class="cap">${err ? "PNG at 3x: 24,000 × 18,000 px" : "PNG at 2x: 1624 × 1080 px"}</div>${err ? `<div class="err">Too large for the browser to draw. Use a smaller scale, or export a frame.</div>` : ""}${unsupported ? `<div class="cap">Drawn as dashed placeholders</div><ul class="unsup"><li>Switch 2 (pack acme-net not installed)</li><li>Link e7 (route curved)</li><li>img3 (assets/rack.png missing)</li></ul>` : ""}</div></div>`,
    `<span class="file-name">${err ? "" : "network.png"}</span><span class="sp"></span>${btn("Cancel", "secondary")}${btn("Download", "primary", err)}`,
    editor(),
  );
const pal = (i, a, k) =>
  `<div class="pi ${i == 0 ? "sel" : ""}"><span>${a}</span><span class="sp"></span>${k ? `<span class="kbd">${k}</span>` : ""}</div>`;

const field = (o) => {
  if (typeof o == "string") o = { value: o };
  o = o || {};
  return `<input class="f${o.num ? " num" : ""}${o.bad ? " bad" : ""}"${o.value != null ? ` value="${o.value}"` : ""}${o.placeholder ? ` placeholder="${o.placeholder}"` : ""}>`;
};
const selectField = (options) =>
  `<select class="f">${options.map((n) => `<option>${n}</option>`).join("")}</select>`;
const message = (t) => `<div class="err">${t}</div>`;
const drop = (inner, bad) =>
  `<div class="drop${bad ? " bad" : ""}">${inner}</div>`;
const cap = (t) => `<div class="cap">${t}</div>`;
const palette = (query) =>
  `<div class="scrim scrim-top"><div class="sheet sheet-palette"><div class="pal-input">${query}<span class="caret"></span></div><div class="pal-list">${pal(0, "Export…", "⌘ E")}${pal(1, "Export selection…", "")}${pal(2, "Export frame…", "")}${pal(3, "Text tool", "T")}</div></div></div>`;
const firstRun = (o = {}) =>
  bar(nav, o.brand) +
  `<div class="body"><div class="welcome${o.bg ? " " + o.bg : " bg-drift"}">${o.art === undefined ? driftField() : o.art}${o.hero === undefined ? nodesHero : o.hero}<h2>Draw your first diagram</h2><p class="lede">Your projects are saved in ~/DrawIt as plain text files.</p><div class="acts">${ibtn("newDiagram", "New diagram", "primary")}${ibtn("newProject", "New project")}${ibtn("folderOpen", "Open folder")}${ibtn("import", "Import a file")}</div></div></div>`;
const landing = (o) =>
  bar(nav) +
  `<div class="head"><div class="titles"><input class="name${o.editing ? " on" : ""}" size="${o.title.length}" value="${o.title}" aria-label="Name">${o.path ? `<span class="path">${o.path}</span>` : ""}</div><span class="sp"></span>${o.actions || ""}</div><div class="body">${o.drift ? driftField() : ""}<div class="page">${o.body}</div></div>`;
const blocked = () =>
  `<div class="body"><div class="center"><h2>DrawIt is open in another tab</h2><p class="lede">Only one tab can edit at a time, so nothing gets written to the wrong place.</p><div class="acts">${btn("Use here", "primary")}</div></div></div>`;
const addCard = (label) => `<div class="card add">${label}</div>`;
const addRow = (label) => `<div class="add-row">${label}</div>`;
const browserRow = (kind, name, on) =>
  `<div class="row${on ? " sel" : ""}">${kind == "file" ? fi("ic-sm") : fo()}${on ? `<b>${name}</b>` : `<span>${name}</span>`}${kind == "file" ? "" : '<span class="sp"></span><span class="more"></span>'}</div>`;
const hint = (text, kind) => `<span class="hint ${kind || ""}">${text}</span>`;
const fieldBlock = (label, control) => `<div class="field-block">${cap(label)}${control}</div>`;

globalThis.Mock = {
  button: btn,
  iconButton: ibtn,
  field: field,
  selectField: selectField,
  dialog: dlg,
  crumbs: crumbsHtml,
  check: cb,
  radio: opt,
  segment: seg,
  header: bar,
  home: home,
  editor: editor,
  exportDialog: exportDlg,
  iconSheet: iconSheet,
  preferenceIcon,
  preferencesIconSheet,
  shapeSheet: shapeSheet,
  connectorSheet: connectorSheet,
  glyph: (n) => ui(n),
  properties: props,
  message: message,
  drop: drop,
  palette: palette,
  firstRun: firstRun,
  landing: landing,
  diagramList: diagramList,
  blocked: blocked,
  diagramCard: dcard,
  addCard: addCard,
  addRow: addRow,
  browserRow: browserRow,
  hint: hint,
  fieldBlock: fieldBlock,
  contextMenu: contextMenu,
  pane: (o) => lib(o || {}),
  toolStrip: (o = {}) => toolbar(o.pos || "", o.grab, o.on || 0),
  filePill: filePill,
  statusPill: statusPill,
};
})();
