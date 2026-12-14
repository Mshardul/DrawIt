// A search box and the shapes by category. A tile is drawn when it scrolls into view.
import { setTip } from "../app/tooltip.ts";
import { mount } from "../render/mount.ts";
import type { PackLoader } from "../shapes/pack-loader.ts";
import type { TextMeasurer } from "../text/measure.ts";
import { groupByCategory, type LibraryEntry, libraryEntries, searchEntries } from "./entries.ts";
import { describePreview } from "./preview.ts";

export interface LibrarySidebarHost {
  loader: PackLoader;
  measurer: TextMeasurer;
  /** A shape was clicked. */
  onPick(entry: LibraryEntry): void;
  /** The outline list, shown on its own tab. */
  outline: HTMLElement;
}

export interface LibrarySidebar {
  element: HTMLElement;
  /** Marks the tile that was clicked; null marks none. Other tiles that share its shape stay unpressed. */
  setArmed(name: string | null): void;
  draggedEntry(event: DragEvent): LibraryEntry | null;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const SHAPE_DRAG_TYPE = "application/x-drawit-shape";
/** The drawing inside a tile, in px. */
const TILE_W = 40;
const TILE_H = 32;
const PREVIEW_W = 34;
const PREVIEW_H = 28;

function fitPreview(svg: SVGSVGElement, keepAspect: boolean): void {
  const group = document.createElementNS(SVG_NS, "g");
  group.append(...svg.childNodes);
  svg.append(group);
  const { x, y, width, height } = group.getBBox();
  if (width === 0 && height === 0) return;
  const heightScale = PREVIEW_H / height;
  const scaleY = Math.min(PREVIEW_W / width, heightScale);
  const scaleX = keepAspect || width === 0 ? scaleY : Math.min(PREVIEW_W / width, heightScale * 1.5);
  const left = TILE_W / 2 - (x + width / 2) * scaleX;
  const top = TILE_H / 2 - (y + height / 2) * scaleY;
  group.setAttribute("transform", `translate(${String(left)} ${String(top)}) scale(${String(scaleX)} ${String(scaleY)})`);
}

export function createLibrarySidebar(host: LibrarySidebarHost): LibrarySidebar {
  const entries = libraryEntries(host.loader);
  const element = document.createElement("aside");
  element.className = "library";
  element.setAttribute("aria-label", "Shapes");
  const tabs = document.createElement("div");
  tabs.className = "library-tabs";
  tabs.setAttribute("role", "tablist");
  const shapesTab = document.createElement("button");
  const outlineTab = document.createElement("button");
  for (const [button, label] of [[shapesTab, "Shapes"], [outlineTab, "Outline"]] as const) {
    button.type = "button";
    button.className = "library-tab";
    button.setAttribute("role", "tab");
    button.textContent = label;
  }
  tabs.append(shapesTab, outlineTab);
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Search shapes";
  search.ariaLabel = "Search shapes";
  const list = document.createElement("div");
  host.outline.hidden = true;
  element.append(tabs, search, list, host.outline);
  let armed: string | null = null;
  let dragged: LibraryEntry | null = null;
  const showTab = (outline: boolean): void => {
    shapesTab.setAttribute("aria-selected", String(!outline));
    outlineTab.setAttribute("aria-selected", String(outline));
    search.hidden = outline;
    list.hidden = outline;
    host.outline.hidden = !outline;
  };
  shapesTab.addEventListener("click", () => { showTab(false); });
  outlineTab.addEventListener("click", () => { showTab(true); });
  showTab(false);

  const seen = new IntersectionObserver((changes) => {
    for (const change of changes) {
      if (!change.isIntersecting) continue;
      const svg = change.target;
      seen.unobserve(svg);
      const entry = entries.find((e) => e.shape === svg.getAttribute("data-shape"));
      if (!entry || !(svg instanceof SVGSVGElement)) continue;
      mount(svg, describePreview(entry, host.loader, host.measurer).nodes);
      fitPreview(svg, host.loader.shape(entry.shape)?.keepAspect === true);
    }
  });

  const button = (entry: LibraryEntry): HTMLButtonElement => {
    const preview = document.createElementNS(SVG_NS, "svg");
    preview.setAttribute("width", String(TILE_W));
    preview.setAttribute("height", String(TILE_H));
    preview.setAttribute("viewBox", `0 0 ${String(TILE_W)} ${String(TILE_H)}`);
    preview.setAttribute("aria-hidden", "true");
    preview.setAttribute("data-shape", entry.shape);
    const item = document.createElement("button");
    item.type = "button";
    item.draggable = true;
    item.className = "library-item";
    setTip(item, entry.name);
    item.setAttribute("aria-label", entry.name);
    item.dataset["shape"] = entry.shape;
    item.dataset["name"] = entry.name;
    item.setAttribute("aria-pressed", String(entry.name === armed));
    item.append(preview);
    item.addEventListener("click", () => { host.onPick(entry); });
    item.addEventListener("dragstart", (event) => {
      if (!event.dataTransfer) return;
      dragged = entry;
      event.dataTransfer.setData(SHAPE_DRAG_TYPE, entry.shape);
      event.dataTransfer.effectAllowed = "copy";
    });
    item.addEventListener("dragend", () => { dragged = null; });
    seen.observe(preview);
    return item;
  };

  const render = (): void => {
    seen.disconnect();
    const groups = groupByCategory(searchEntries(entries, search.value));
    if (groups.length === 0) {
      const none = document.createElement("p");
      none.className = "library-empty";
      none.textContent = "No shapes match.";
      list.replaceChildren(none);
      return;
    }
    list.replaceChildren(
      ...groups.map(({ category, entries: group }) => {
        const section = document.createElement("section");
        const heading = document.createElement("h2");
        heading.textContent = category;
        const items = document.createElement("div");
        items.className = "library-items";
        items.append(...group.map(button));
        section.append(heading, items);
        return section;
      }),
    );
  };

  search.addEventListener("input", render);
  render();

  return {
    element,
    setArmed(name) {
      armed = name;
      for (const item of list.querySelectorAll<HTMLElement>(".library-item")) item.setAttribute("aria-pressed", String(item.dataset["name"] === name));
    },
    draggedEntry: (event) => event.dataTransfer?.types.includes(SHAPE_DRAG_TYPE) ? dragged : null,
  };
}
