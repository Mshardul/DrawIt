function mountCatalogue(groups) {
  const slug = (s) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const aliases = new Map();
  const leaves = [];
  function node([label, scenes, modes = []], prefix = "") {
    const path = prefix + slug(label);
    if (prefix) aliases.set(slug(label), path);
    const tabs = modes.map((mode) => {
      if (Array.isArray(mode)) return node(mode, path + "/");
      const tab = { label: mode, path: `${path}/${slug(mode)}`, tabs: [], scenes: scenes.filter((scene) => scene[5] === mode) };
      leaves.push(tab);
      return tab;
    });
    const item = { label, path, tabs, scenes };
    if (!tabs.length) leaves.push(item);
    return item;
  }
  const root = { tabs: groups.map((group) => node(group)) };
  const ctl = document.getElementById("ctl");
  const stack = document.getElementById("stack");
  const sceneId = (scene) => slug(scene[0]);
  let current;
  let focus;

  const fromPath = (path) => {
    let parts = path.split("/").filter(Boolean);
    if (parts.length && !root.tabs.some((page) => page.path === parts[0])) {
      const alias = aliases.get(parts[0]);
      if (alias) {
        parts = [...alias.split("/"), ...parts.slice(1)];
      } else {
        const leaf = leaves.find((item) => item.scenes.some((scene) => sceneId(scene) === parts[0]));
        if (leaf) return [leaf, parts[0]];
      }
    }
    let item = root;
    let prefix = "";
    while (item.tabs.length) {
      const requested = item.tabs.find((tab) => tab.path === prefix + parts[0]);
      if (requested) parts.shift();
      item = requested || item.tabs.find((tab) => tab.path === prefix + "cards") || item.tabs[0];
      prefix = item.path + "/";
    }
    return [item, item.scenes.some((scene) => sceneId(scene) === parts[0]) ? parts[0] : null];
  };

  const active = (tab) => current.path === tab.path || current.path.startsWith(tab.path + "/");
  function nav(item) {
    if (!item.tabs.length) return "";
    const buttons = item.tabs.map((tab) =>
      `<button type="button" aria-pressed="${active(tab)}" data-path="${tab.path}">${tab.label}</button>`).join("");
    const cls = item === root ? "ctl-pages" : "ctl-modes";
    return `<nav class="${cls}" aria-label="${item.label || "Mockup pages"}">${buttons}</nav>` + nav(item.tabs.find(active));
  }
  function draw() {
    ctl.innerHTML = nav(root);
    const view = ([name, note, render, editor, winClass]) => {
      const win = ["win", editor && "ed", winClass].filter(Boolean).join(" ");
      return `<section class="view" id="${slug(name)}"><div class="note"><b>${name}.</b> ${note}</div><div class="${win}">${render()}</div></section>`;
    };
    const strips = [...new Set(current.scenes.map((scene) => scene[6]).filter(Boolean))];
    const cell = ([name, note, render, editor, winClass]) => {
      const win = ["win", editor && "ed", winClass].filter(Boolean).join(" ");
      return `<section class="view" id="${slug(name)}"><b class="cell-title">${name}</b><div class="cell-note">${note}</div><div class="${win}">${render()}</div></section>`;
    };
    stack.innerHTML = strips.length
      ? strips.map((label) => `<section class="strip-group"><h2>${label}</h2><div class="strip-wrap"><div class="strip">${current.scenes.filter((scene) => scene[6] === label).map(cell).join("")}</div></div></section>`).join("")
      : current.scenes.map(view).join("");
    try {
      history.replaceState(null, "", "#" + current.path + (focus ? "/" + focus : ""));
    } catch (e) {}
    const target = focus && document.getElementById(focus);
    if (target) window.scrollBy(0, target.getBoundingClientRect().top - ctl.getBoundingClientRect().bottom);
    else window.scrollTo(0, 0);
  }
  const navigate = (path) => {
    [current, focus] = fromPath(path);
    draw();
  };
  document.addEventListener("click", (e) => {
    const button = e.target.closest(".ctl button[data-path]");
    if (button) navigate(button.dataset.path);
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select")) return;
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    const cur = current.scenes.findIndex((scene) => !focus || sceneId(scene) === focus);
    const next = current.scenes[cur + dir];
    if (!next) return;
    e.preventDefault();
    focus = sceneId(next);
    draw();
  });
  const followHash = () => navigate(location.hash.slice(1));
  window.addEventListener("hashchange", followHash);
  followHash();
}
