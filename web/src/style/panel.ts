// The style panel: one row per property of the selection, built from the property registry. Every edit goes through a command and the panel is redrawn from the document.
import { setTip } from "../app/tooltip.ts";
import { iconButton, iconToggle } from "../app/icons.ts";
import type { OpenFile } from "../app/workspace.ts";
import { type Command, CommandError } from "../commands/command.ts";
import { FONT_FAMILIES } from "../text/fonts.ts";
import { lockCommand, lockState } from "../edit/lock.ts";
import type { TextMeasurer } from "../text/measure.ts";
import { createArrangeGroup } from "./arrange-group.ts";
import { clearStyle, setStyle } from "./commands.ts";
import { type ColourStore, RecentColours, themeTokens } from "./colours.ts";
import { geometryCommand, geometryFields, type GeometryField, type GeometryName } from "./geometry.ts";
import { type FieldValue, type PanelField, panelFields } from "./panel-model.ts";

export interface StylePanelHost {
  getFile(): OpenFile | null;
  measurer: TextMeasurer;
  /** Redraws the canvas and the unsaved indicator after the document changed. */
  refresh(): void;
  /** Recent colours. Absent colours stay in this panel only. */
  colours?: ColourStore;
}

export interface StylePanel {
  element: HTMLElement;
  /** Shows the fields of the current selection. */
  update(): void;
}

type Control = HTMLInputElement | HTMLSelectElement;

interface Row {
  field: PanelField;
  input: Control;
  clear: HTMLButtonElement;
  /** Colour properties only: the button that opens the picker and the picker itself. */
  pick?: HTMLButtonElement;
  picker?: HTMLElement;
}

const SVG_NS = "http://www.w3.org/2000/svg";

function swatch(colour: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("aria-hidden", "true");
  const rect = document.createElementNS(SVG_NS, "rect");
  for (const [name, value] of Object.entries({ x: "0.5", y: "0.5", width: "15", height: "15", fill: colour, stroke: "#888" })) rect.setAttribute(name, value);
  svg.append(rect);
  return svg;
}

const text = (value: FieldValue): string =>
  value.state === "same" && (typeof value.value === "string" || typeof value.value === "number") ? String(value.value) : "";

const fieldLabel = ({ def }: PanelField): string => def.key === "radius" ? "Corner radius" : def.name;

export function createStylePanel(host: StylePanelHost): StylePanel {
  const element = document.createElement("aside");
  element.className = "style-panel";
  element.setAttribute("aria-label", "Style");
  let rows: Row[] = [];
  let shown = "";
  const recent = new RecentColours(host.colours);
  const geometry = document.createElement("div");

  const lockBox = document.createElement("input");
  lockBox.type = "checkbox";
  const arrange = createArrangeGroup(host);
  arrange.element.append(iconToggle(lockBox, "Locked", ["unlocked", "locked"]));
  element.append(arrange.element, geometry);

  const closePickers = (): void => {
    for (const row of rows) if (row.picker) row.picker.hidden = true;
  };

  const apply = (command: Command): void => {
    const file = host.getFile();
    if (!file) return;
    try {
      file.history.execute(command);
    } catch (e) {
      if (!(e instanceof CommandError)) throw e;
    }
    host.refresh();
  };

  const commit = (row: Row): void => {
    const { field, input } = row;
    if (input instanceof HTMLSelectElement) {
      apply(setStyle(field.ids, { [field.def.key]: input.value }));
      return;
    }
    if (input.type === "checkbox") {
      apply(setStyle(field.ids, { [field.def.key]: input.checked }));
      return;
    }
    const raw = input.value.trim();
    if (raw === "") {
      input.removeAttribute("aria-invalid");
      if (field.overridden) apply(clearStyle(field.ids, [field.def.key]));
      return;
    }
    const value = field.def.type === "number" ? Number(raw) : raw;
    if (!field.def.accepts(value)) {
      input.setAttribute("aria-invalid", "true");
      return;
    }
    input.removeAttribute("aria-invalid");
    apply(setStyle(field.ids, { [field.def.key]: value }));
  };

  const choose = (row: Row, colour: string): void => {
    recent.add(colour);
    apply(setStyle(row.field.ids, { [row.field.def.key]: colour }));
    closePickers();
  };

  const colourButton = (row: Row, label: string, colour: string): HTMLButtonElement => {
    const button = document.createElement("button");
    button.type = "button";
    button.ariaLabel = label;
    setTip(button, label);
    button.append(swatch(colour));
    button.addEventListener("click", () => { choose(row, label); });
    return button;
  };

  const group = (name: string, ...children: Node[]): HTMLElement => {
    const box = document.createElement("div");
    box.setAttribute("role", "group");
    box.ariaLabel = name;
    box.className = "colour-group";
    box.append(...children);
    return box;
  };

  const openPicker = (row: Row): void => {
    const { picker } = row;
    const file = host.getFile();
    if (!picker || !file) return;
    const name = row.field.def.name;
    const custom = document.createElement("input");
    custom.type = "color";
    custom.ariaLabel = `Custom ${name}`;
    custom.addEventListener("change", () => { choose(row, custom.value); });
    const sections = [
      group("Theme", ...themeTokens(file.document).map((t) => colourButton(row, t.token, t.colour))),
    ];
    const used = recent.list();
    if (used.length > 0) sections.push(group("Recent", ...used.map((c) => colourButton(row, c, c))));
    picker.replaceChildren(...sections, custom);
    closePickers();
    picker.hidden = false;
  };

  const control = ({ def }: PanelField): Control => {
    if (def.type === "choice" || def.type === "font") {
      const select = document.createElement("select");
      // Shown when the selection has no single value among the options.
      const none = new Option("", "", true, true);
      none.disabled = true;
      select.append(none, ...(def.choices ?? FONT_FAMILIES).map((c) => new Option(c, c)));
      return select;
    }
    const input = document.createElement("input");
    input.type = def.type === "boolean" ? "checkbox" : def.type === "number" ? "number" : "text";
    if (def.type === "number") {
      if (def.min !== undefined) input.min = String(def.min);
      if (def.max !== undefined) input.max = String(def.max);
      input.step = def.max === 1 ? "0.05" : "1";
    }
    return input;
  };

  const build = (field: PanelField): Row => {
    const input = control(field);
    const name = fieldLabel(field);
    input.setAttribute("aria-label", name);
    const clear = document.createElement("button");
    clear.type = "button";
    iconButton(clear, "clear", `Clear ${name.toLowerCase()}`);
    const row: Row = { field, input, clear };
    if (field.def.type === "colour" || field.def.type === "fill") {
      const pick = document.createElement("button");
      pick.type = "button";
      iconButton(pick, "pickColour", `Pick ${field.def.name}`);
      const picker = document.createElement("div");
      picker.setAttribute("role", "group");
      picker.ariaLabel = `${field.def.name} colours`;
      picker.className = "colour-picker";
      picker.hidden = true;
      row.pick = pick;
      row.picker = picker;
      pick.addEventListener("click", () => { if (picker.hidden) openPicker(row); else closePickers(); });
    }
    input.addEventListener("change", () => { commit(row); });
    clear.addEventListener("click", () => { apply(clearStyle(row.field.ids, [row.field.def.key])); });
    return row;
  };

  const show = (row: Row, field: PanelField): void => {
    row.field = field;
    const mixed = field.value.state === "mixed";
    const { input } = row;
    if (input instanceof HTMLInputElement && input.type === "checkbox") {
      input.checked = field.value.state === "same" && field.value.value === true;
      input.indeterminate = mixed;
    } else {
      input.value = text(field.value);
      if (input instanceof HTMLInputElement) input.placeholder = mixed ? "Mixed" : "none";
    }
    input.removeAttribute("aria-invalid");
    row.clear.hidden = !field.overridden;
    input.disabled = field.locked;
    row.clear.disabled = field.locked;
    if (row.pick) row.pick.disabled = field.locked;
  };

  let geometryShown = "";
  let geometryRows: { name: GeometryName; input: HTMLInputElement; line: HTMLDivElement }[] = [];
  const commitGeometry = (name: GeometryName, input: HTMLInputElement): void => {
    const file = host.getFile();
    if (!file) return;
    const raw = input.value.trim();
    const value = Number(raw);
    if (raw === "" || !Number.isFinite(value)) {
      input.setAttribute("aria-invalid", "true");
      return;
    }
    input.removeAttribute("aria-invalid");
    const command = geometryCommand(file.document, host.measurer, file.history.selection, name, value);
    if (command) apply(command);
    else host.refresh();
  };
  const paintGeometry = (fields: GeometryField[]): void => {
    const signature = fields.map((field) => field.name).join();
    if (signature !== geometryShown) {
      geometryShown = signature;
      geometryRows = fields.map((field) => {
        const input = document.createElement("input");
        input.type = "number";
        input.step = "1";
        input.setAttribute("aria-label", field.name);
        input.addEventListener("change", () => { commitGeometry(field.name, input); });
        const label = document.createElement("label");
        label.append(field.name, input);
        const line = document.createElement("div");
        line.className = "style-row";
        line.append(label);
        return { name: field.name, input, line };
      });
      geometry.replaceChildren(...geometryRows.map((row) => row.line));
    }
    for (const row of geometryRows) {
      const field = fields.find((item) => item.name === row.name);
      if (!field) continue;
      const mixed = field.value.state === "mixed";
      row.input.value = field.value.state === "same" ? String(field.value.value) : "";
      row.input.placeholder = mixed ? "Mixed" : "";
      row.input.disabled = field.disabled;
      row.input.removeAttribute("aria-invalid");
    }
  };

  lockBox.addEventListener("change", () => {
    const file = host.getFile();
    const command = file && lockCommand(file.document, file.history.selection, lockBox.checked);
    if (command) apply(command);
    else host.refresh();
  });

  element.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePickers();
  });

  return {
    element,
    update() {
      const file = host.getFile();
      const fields = file ? panelFields(file.document, file.history.selection) : [];
      const signature = fields.map((f) => f.def.key).join();
      if (signature !== shown) {
        shown = signature;
        rows = fields.map(build);
        element.replaceChildren(
          arrange.element,
          geometry,
          ...rows.map((row) => {
            const label = document.createElement("label");
            label.append(fieldLabel(row.field), row.input);
            const line = document.createElement("div");
            line.className = "style-row";
            line.append(label, ...(row.pick ? [row.pick] : []), row.clear);
            const cell = document.createElement("div");
            cell.append(line, ...(row.picker ? [row.picker] : []));
            return cell;
          }),
        );
      }
      rows.forEach((row, i) => { const field = fields[i]; if (field) show(row, field); });
      paintGeometry(file ? geometryFields(file.document, host.measurer, file.history.selection) : []);
      arrange.update();
      const state = file ? lockState(file.document, file.history.selection) : null;
      lockBox.checked = state === "locked";
      lockBox.indeterminate = state === "mixed";
      element.hidden = state === null;
    },
  };
}
