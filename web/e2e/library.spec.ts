import { expect, test, type Page } from "@playwright/test";

// The shape library sidebar and the shape tool in the real shell over an in-memory workspace.
const file = `diagram version=1

node a "Alpha" shape=rect

layout {
  a x=40 y=40 w=100 h=50
}
`;

interface Hooks {
  nodes(): { id: string; shape: string }[];
  layout(id: string): { x: number; y: number; w?: number; h?: number } | undefined;
  selection(): string[];
  zoomIn(): void;
  undo(): void;
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto("/");
  await page.evaluate(async (text) => {
    const load = <T>(path: string) => import(path) as Promise<T>;
    const { mountShell } = await load<typeof import("../src/testing/mount-shell.ts")>("/src/testing/mount-shell.ts");
    const { shell } = await mountShell({ "a.drawit.kdl": text });
    (window as unknown as { hooks: Hooks }).hooks = {
      nodes: () => (shell.file?.document.elements ?? []).flatMap((e) => (e.kind === "node" ? [{ id: e.id, shape: e.shape }] : [])),
      layout: (id) => shell.file?.document.layout.find((l) => l.id === id),
      selection: () => shell.file?.history.selection ?? [],
      zoomIn: () => { shell.setView({ x: 16, y: 24, scale: 1.25 }); },
      undo: () => {
        shell.file?.history.undo();
        shell.refresh();
      },
    };
  }, file);
});

const nodes = (page: Page) => page.evaluate(() => (window as unknown as { hooks: Hooks }).hooks.nodes());
const layout = (page: Page, id: string) => page.evaluate((i) => (window as unknown as { hooks: Hooks }).hooks.layout(i), id);
const selection = (page: Page) => page.evaluate(() => (window as unknown as { hooks: Hooks }).hooks.selection());
const undo = (page: Page) => page.evaluate(() => { (window as unknown as { hooks: Hooks }).hooks.undo(); });
const library = (page: Page) => page.getByRole("complementary", { name: "Shapes" });
const item = (page: Page, name: string) => library(page).getByRole("button", { name, exact: true });
const canvas = (page: Page) => page.locator(".canvas");

test("the sidebar lists the built-in shapes and the pack shapes by category", async ({ page }) => {
  await expect(library(page).getByRole("heading", { name: "Basic" })).toBeVisible();
  await expect(item(page, "Rectangle")).toBeVisible();
  await expect(item(page, "Ellipse")).toBeVisible();
  await expect(item(page, "Rounded rectangle")).toBeVisible();
});

test("the rounded tile exaggerates its corner without changing the placed shape", async ({ page }) => {
  const tile = item(page, "Rounded rectangle");
  const preview = tile.locator("svg rect");
  await expect(preview).toBeAttached();
  const radius = await preview.evaluate((rect: SVGRectElement) => rect.rx.baseVal.value * (rect.getScreenCTM()?.a ?? 0));
  expect(radius).toBeGreaterThanOrEqual(4);
  await expect(item(page, "Rectangle").locator("svg rect").first()).toBeAttached();

  await tile.click();
  await canvas(page).click({ position: { x: 400, y: 300 } });
  const path = canvas(page).locator(".elements path").last();
  expect(await path.evaluate((element: SVGPathElement) => element.getPointAtLength(0).x)).toBeCloseTo(8);
});

test("the rectangle properties label the corner radius", async ({ page }) => {
  await page.keyboard.press("ControlOrMeta+a");
  await expect(page.getByRole("spinbutton", { name: "Corner radius" })).toBeVisible();
});

test("library previews share one drawn width and the icon stroke", async ({ page }) => {
  const drawn = async (name: string) => {
    await expect(item(page, name).locator("svg > g")).toHaveCount(1);
    return item(page, name).locator("svg").evaluate((svg) => {
      const group = svg.querySelector("g");
      const parts = [...svg.querySelectorAll("path, rect, ellipse, circle, line, polygon")];
      const box = group?.getBoundingClientRect();
      const stroke = parts[0] ? getComputedStyle(parts[0]).strokeWidth : "";
      return { width: box?.width ?? 0, stroke };
    });
  };
  const rectangle = await drawn("Rectangle");
  const database = await drawn("Database");
  expect(rectangle.width).toBeCloseTo(database.width, 0);
  expect(rectangle.stroke).toBe("1.4px");
  expect(database.stroke).toBe("1.4px");
});

test("the library keeps the circular parts of UML symbols round", async ({ page }) => {
  const search = library(page).getByRole("searchbox", { name: "Search shapes" });
  for (const name of ["Initial", "Final", "Actor"]) {
    await search.fill(name);
    const circle = item(page, name).locator("svg :is(circle, ellipse)").first();
    await expect(circle).toBeVisible();
    const box = await circle.boundingBox();
    if (!box) throw new Error(`Missing ${name} preview geometry`);
    expect(box.width, name).toBeCloseTo(box.height, 1);
  }
});

test("shapes are tiles, four to a row, with the name on hover and not written under the drawing", async ({ page }) => {
  const tile = item(page, "Rounded rectangle");
  await expect(tile).toHaveAttribute("data-tip", "Rounded rectangle");
  await expect(tile).toHaveText("");
  await expect(tile).toHaveCSS("height", "44px");
  const tiles = library(page).locator("section").first().getByRole("button");
  const at = async (index: number) => (await tiles.nth(index).boundingBox())?.y ?? 0;
  const first = await at(0);
  expect(await at(3)).toBeCloseTo(first, 0);
  expect(await at(4)).toBeGreaterThan(first + 20);
  const preview = tile.locator("svg");
  const box = await preview.boundingBox();
  expect(box?.width).toBeCloseTo(40, 0);
  expect(box?.height).toBeCloseTo(32, 0);
  const part = preview.locator("rect").first();
  await expect(part).toBeAttached();
  expect(await part.evaluate((el) => getComputedStyle(el).vectorEffect)).toBe("non-scaling-stroke");
  await tile.hover();
  await expect(tile).toHaveCSS("background-color", "rgb(243, 243, 243)");
});

test("search narrows the list by name and tag, and says when nothing matches", async ({ page }) => {
  const search = library(page).getByRole("searchbox", { name: "Search shapes" });
  await search.fill("oval");
  await expect(item(page, "Ellipse")).toBeVisible();
  await expect(item(page, "Rectangle")).toBeHidden();
  await search.fill("zzzz");
  await expect(library(page).getByText("No shapes match.")).toBeVisible();
});

test("the library still fits four tiles when resized to its minimum width", async ({ page }) => {
  const grip = page.getByRole("separator", { name: "Library width" });
  const edge = await grip.boundingBox();
  if (!edge) throw new Error("no library resize handle");
  await page.mouse.move(edge.x + edge.width / 2, edge.y + 100);
  await page.mouse.down();
  await page.mouse.move(edge.x - 100, edge.y + 100);
  await page.mouse.up();
  await expect(library(page)).toHaveCSS("width", "180px");
  expect(await library(page).evaluate((panel) => panel.scrollWidth - panel.clientWidth)).toBe(0);
});

test("a click on the canvas places the armed shape at its size, selects it and ends the tool", async ({ page }) => {
  await item(page, "Rounded rectangle").click();
  await expect(item(page, "Rounded rectangle")).toHaveAttribute("aria-pressed", "true");
  const box = await canvas(page).boundingBox();
  if (!box) throw new Error("no canvas");
  await page.mouse.click(box.x + 400, box.y + 300);
  const placedNodes = await nodes(page);
  expect(placedNodes.at(-1)).toEqual({ id: "rounded-rect", shape: "core.rounded-rect" });
  const placed = await layout(page, "rounded-rect");
  expect(placed).toMatchObject({ w: 160, h: 80 });
  expect(await selection(page)).toEqual(["rounded-rect"]);
  await expect(item(page, "Rounded rectangle")).toHaveAttribute("aria-pressed", "false");
  await page.mouse.click(box.x + 700, box.y + 500);
  expect((await nodes(page)).length).toBe(2);
});

test("a drag sizes the shape, and undo removes it in one step", async ({ page }) => {
  await item(page, "Ellipse").click();
  const box = await canvas(page).boundingBox();
  if (!box) throw new Error("no canvas");
  await page.mouse.move(box.x + 300, box.y + 300);
  await page.mouse.down();
  await page.mouse.move(box.x + 420, box.y + 380, { steps: 5 });
  await page.mouse.up();
  const placed = await layout(page, "ellipse");
  expect(placed?.w).toBeGreaterThan(100);
  expect(placed?.h).toBeGreaterThan(60);
  await undo(page);
  expect((await nodes(page)).map((n) => n.id)).toEqual(["a"]);
});

test("dropping a library tile places its default-size shape at the drop point", async ({ page }) => {
  await page.evaluate(() => { (window as unknown as { hooks: Hooks }).hooks.zoomIn(); });
  const stage = canvas(page);
  const tile = item(page, "Rounded rectangle");
  await tile.dragTo(stage, { targetPosition: { x: 416, y: 324 } });
  expect(await nodes(page)).toEqual([{ id: "a", shape: "rect" }, { id: "rounded-rect", shape: "core.rounded-rect" }]);
  expect(await layout(page, "rounded-rect")).toMatchObject({ x: 240, y: 200, w: 160, h: 80 });
  expect(await selection(page)).toEqual(["rounded-rect"]);
  await expect(tile).toHaveAttribute("aria-pressed", "false");
  await undo(page);
  expect((await nodes(page)).map((node) => node.id)).toEqual(["a"]);
});

test("dragging a library tile outside the canvas does not place or arm it", async ({ page }) => {
  const tile = item(page, "Rounded rectangle");
  await tile.dragTo(library(page).getByRole("searchbox", { name: "Search shapes" }));
  expect((await nodes(page)).map((node) => node.id)).toEqual(["a"]);
  await expect(tile).toHaveAttribute("aria-pressed", "false");
});

test("dragging a shape label moves the shape without selecting its text", async ({ page }) => {
  const label = canvas(page).getByText("Alpha");
  const box = await label.boundingBox();
  if (!box) throw new Error("no label");
  await page.mouse.move(box.x + 1, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 64, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  expect((await layout(page, "a"))?.x).toBeGreaterThan(40);
  expect(await page.evaluate(() => getSelection()?.toString())).toBe("");
  await expect(label).toHaveCSS("user-select", "none");
});

test("the text editor still allows selecting label text", async ({ page }) => {
  const sidebar = library(page);
  await sidebar.getByRole("tab", { name: "Outline" }).click();
  await sidebar.getByRole("option", { name: "Alpha" }).dblclick();
  const editor = page.locator("textarea.text-edit");
  await expect(editor).toHaveValue("Alpha");
  await editor.press("ControlOrMeta+a");
  expect(await editor.evaluate((input: HTMLTextAreaElement) => input.value.slice(input.selectionStart, input.selectionEnd))).toBe("Alpha");
});

test("Escape and a second click on the armed entry disarm the tool", async ({ page }) => {
  await item(page, "Rectangle").click();
  await page.keyboard.press("Escape");
  await expect(item(page, "Rectangle")).toHaveAttribute("aria-pressed", "false");
  await item(page, "Rectangle").click();
  await item(page, "Rectangle").click();
  await expect(item(page, "Rectangle")).toHaveAttribute("aria-pressed", "false");
  const box = await canvas(page).boundingBox();
  if (!box) throw new Error("no canvas");
  await page.mouse.click(box.x + 400, box.y + 300);
  expect((await nodes(page)).length).toBe(1);
});
