// Pointer and key input for move and resize: drag a selected element or a handle, arrow-key nudge.
// A drag previews on a copy of the document (the fast path: only transforms and sizes change on
// screen) and commits one command on release, so it is one undo step.
import { applyCommand, type Command } from "../commands/command.ts";
import type { OpenFile } from "../app/workspace.ts";
import type { Tool } from "../app/tool.ts";
import type { DiagramDocument } from "../model/index.ts";
import { EDGE_HANDLE_SELECTOR } from "../render/overlay.ts";
import { drawnBoxes } from "../render/boxes.ts";
import { hitTest } from "../select/select.ts";
import type { TextMeasurer } from "../text/measure.ts";
import { screenToWorld, type Pt, type View } from "../view/view.ts";
import { dragGuides, type DragGuides, type GuideBox } from "./guides.ts";
import { type Handle, moveCommand, nudgeCommand, redrawIds, resizeCommand } from "./transform.ts";

/** Pointer travel (screen px) before a press becomes a drag. */
const DRAG_THRESHOLD = 3;
/** How close (screen px) an edge must be before a drag snaps to it. */
const GUIDE_PX = 6;

export interface TransformInputHost {
  target: SVGSVGElement;
  getView(): View;
  getFile(): OpenFile | null;
  measurer: TextMeasurer;
  /** Moving and resizing by pointer work only while the select tool is current. */
  getTool(): Tool;
  /** Grid size to snap drags to, or 0 when snap is off. */
  getGrid(): number;
  /** Draws this document instead of the file's until set back to null. */
  setPreview(doc: DiagramDocument | null): void;
  /** Redraws the canvas only; used on every pointer move. `changed` lists the IDs whose drawing differs from the last draw. */
  redraw(changed?: ReadonlySet<string>): void;
  /** Redraws everything including the unsaved indicator; used after a commit. */
  refresh(): void;
  /** Alignment lines and spacing hints for the drag in progress, or null. */
  setGuides(guides: DragGuides | null): void;
}

interface Drag {
  pointer: number;
  /** Press position in world coordinates and screen px. */
  world: Pt;
  screen: Pt;
  action: { kind: "move" } | { kind: "resize"; id: string; handle: Handle };
  active: boolean;
}

const isHandle = (value: string | undefined): value is Handle =>
  value !== undefined && ["n", "ne", "e", "se", "s", "sw", "w", "nw"].includes(value);

/** Wires move, resize and nudge input to `host`. Returns a function that removes it. */
export function attachTransformInput(host: TransformInputHost): () => void {
  const { target } = host;
  let drag: Drag | null = null;
  /** IDs the last preview frame changed. */
  let drawn: ReadonlySet<string> = new Set();

  // The canvas box is read once per press: reading it on every move would force a layout of the
  // whole canvas after each redraw.
  let box: DOMRect = target.getBoundingClientRect();
  const world = (event: { clientX: number; clientY: number }): Pt =>
    screenToWorld(host.getView(), { x: event.clientX - box.left, y: event.clientY - box.top });
  // Holding Alt (Option) bypasses snap for that event.
  const asBox = (b: { x: number; y: number; w: number; h: number }): GuideBox => ({ x: b.x, y: b.y, w: b.w, h: b.h });
  const commandFor = (file: OpenFile, d: Drag, now: Pt, bypass: boolean): Command | null => {
    const grid = bypass ? 0 : host.getGrid();
    let dx = now.x - d.world.x;
    let dy = now.y - d.world.y;
    const threshold = grid > 0 ? 0 : GUIDE_PX / (host.getView().scale || 1);
    const boxes = drawnBoxes(file.document, host.measurer);
    const action = d.action;
    if (action.kind === "move") {
      const selected = new Set(file.history.selection);
      const movingBoxes = boxes.filter((b) => selected.has(b.element.id) && !b.locked);
      const movingIds = new Set(movingBoxes.map((b) => b.element.id));
      const moving = movingBoxes.map(asBox);
      const others = boxes.filter((b) => !movingIds.has(b.element.id)).map(asBox);
      if (grid === 0 && moving.length > 0) {
        const guides = dragGuides(moving, others, dx, dy, threshold);
        dx += guides.dx;
        dy += guides.dy;
        host.setGuides(guides);
      }
      const command = moveCommand(file.document, host.measurer, file.history.selection, dx, dy, grid);
      if (grid > 0 && moving[0] && command?.type === "setLayout") {
        const change = command.changes.find((c) => c.id === movingBoxes[0]?.element.id);
        const adx = (change?.set?.x ?? moving[0].x) - moving[0].x;
        const ady = (change?.set?.y ?? moving[0].y) - moving[0].y;
        host.setGuides(dragGuides(moving, others, adx, ady, 0));
      }
      if (moving.length === 0) host.setGuides(null);
      return command;
    }
    const current = boxes.find((b) => b.element.id === action.id);
    if (current && grid === 0) {
      const handle = action.handle;
      const others = boxes.filter((b) => b.element.id !== current.element.id).map(asBox);
      const proposed = {
        x: current.x + (handle.includes("w") ? dx : 0),
        y: current.y + (handle.includes("n") ? dy : 0),
        w: current.w + (handle.includes("e") ? dx : 0) - (handle.includes("w") ? dx : 0),
        h: current.h + (handle.includes("s") ? dy : 0) - (handle.includes("n") ? dy : 0),
      };
      if (handle.includes("w") || handle.includes("e")) {
        const edge = handle.includes("w") ? proposed.x : proposed.x + proposed.w;
        dx += dragGuides([{ x: edge, y: proposed.y, w: 0, h: proposed.h }], others, 0, 0, threshold).dx;
      }
      if (handle.includes("n") || handle.includes("s")) {
        const edge = handle.includes("n") ? proposed.y : proposed.y + proposed.h;
        dy += dragGuides([{ x: proposed.x, y: edge, w: proposed.w, h: 0 }], others, 0, 0, threshold).dy;
      }
      const snapped = {
        x: current.x + (handle.includes("w") ? dx : 0),
        y: current.y + (handle.includes("n") ? dy : 0),
        w: current.w + (handle.includes("e") ? dx : 0) - (handle.includes("w") ? dx : 0),
        h: current.h + (handle.includes("s") ? dy : 0) - (handle.includes("n") ? dy : 0),
      };
      host.setGuides(dragGuides([snapped], others, 0, 0, 0));
    } else host.setGuides(null);
    return resizeCommand(file.document, host.measurer, action.id, action.handle, dx, dy, grid);
  };
  const cancel = (): void => {
    if (!drag) return;
    const wasActive = drag.active;
    drag = null;
    drawn = new Set();
    host.setPreview(null);
    host.setGuides(null);
    if (wasActive) host.redraw();
  };

  const onPointerDown = (event: PointerEvent): void => {
    const file = host.getFile();
    if (event.button !== 0 || !file || host.getTool() !== "select") return;
    box = target.getBoundingClientRect();
    const p = world(event);
    const base = { pointer: event.pointerId, world: p, screen: { x: event.clientX, y: event.clientY }, active: false };
    const handle = event.target instanceof Element ? event.target.closest("[data-handle]") : null;
    const [only] = file.history.selection;
    const handleName = handle?.getAttribute("data-handle") ?? undefined;
    if (isHandle(handleName) && only !== undefined) {
      target.setPointerCapture(event.pointerId);
      drag = { ...base, action: { kind: "resize", id: only, handle: handleName } };
      return;
    }
    // The edge's own handles sit on it; their drags are not a move of the edge.
    // A selection modifier changes the selection on the press; once the pointer moves, that selection moves.
    if (event.target instanceof Element && event.target.closest(EDGE_HANDLE_SELECTOR)) return;
    const hit = hitTest(file.document, host.measurer, p, host.getView().scale);
    if (hit !== null && file.history.selection.includes(hit)) drag = { ...base, action: { kind: "move" } };
  };
  const onPointerMove = (event: PointerEvent): void => {
    const file = host.getFile();
    if (!drag || drag.pointer !== event.pointerId || !file) return;
    if (!drag.active && Math.hypot(event.clientX - drag.screen.x, event.clientY - drag.screen.y) < DRAG_THRESHOLD) return;
    drag.active = true;
    const command = commandFor(file, drag, world(event), event.altKey);
    host.setPreview(command ? applyCommand(file.document, command).document : null);
    // Redraw what changed this frame and what the previous frame changed (it may have snapped back).
    const now = redrawIds(file.document, command);
    host.redraw(new Set([...drawn, ...now]));
    drawn = now;
  };
  const onPointerUp = (event: PointerEvent): void => {
    const file = host.getFile();
    if (!drag || drag.pointer !== event.pointerId) return;
    const d = drag;
    drag = null;
    drawn = new Set();
    host.setPreview(null);
    const command = file && d.active ? commandFor(file, d, world(event), event.altKey) : null;
    host.setGuides(null);
    if (file && command) file.history.execute(command);
    host.refresh();
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    const file = host.getFile();
    const t = event.target;
    if (!file || t instanceof HTMLInputElement || t instanceof HTMLSelectElement || t instanceof HTMLTextAreaElement) return;
    if (event.key === "Escape") {
      cancel();
      return;
    }
    if (drag || event.metaKey || event.ctrlKey || event.altKey) return;
    const { selection } = file.history;
    const command = nudgeCommand(file.document, host.measurer, selection, event.key, event.shiftKey);
    if (!command) return;
    event.preventDefault();
    // Held or repeated nudges of the same selection are one undo step.
    file.history.execute(command, { group: `nudge:${selection.join(",")}` });
    host.refresh();
  };

  target.addEventListener("pointerdown", onPointerDown);
  target.addEventListener("pointermove", onPointerMove);
  target.addEventListener("pointerup", onPointerUp);
  target.addEventListener("pointercancel", cancel);
  addEventListener("keydown", onKeyDown);
  return () => {
    target.removeEventListener("pointerdown", onPointerDown);
    target.removeEventListener("pointermove", onPointerMove);
    target.removeEventListener("pointerup", onPointerUp);
    target.removeEventListener("pointercancel", cancel);
    removeEventListener("keydown", onKeyDown);
  };
}
