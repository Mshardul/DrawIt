import { expect, test, type Page } from "@playwright/test";

// Outline, context menu, alias tiles, hover and alignment guides in the real shell.
const file = `diagram version=1

node a "Alpha" shape=rect
node b "Beta" shape=ellipse

layout {
  a x=40 y=40 w=100 h=50
  b x=240 y=40 w=100 h=50
}
`;

interface Hooks {
  selection(): string[];
  select(ids: string[]): void;
  layout(id: string): { x: number; y: number } | undefined;
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 700 });
  await page.goto("/");
  await page.evaluate(async (text) => {
    const load = <T>(path: string) => import(path) as Promise<T>;
    const { mountShell } = await load<typeof import("../src/testing/mount-shell.ts")>("/src/testing/mount-shell.ts");
    const { shell } = await mountShell({ "a.drawit.kdl": text });
    shell.setView({ x: 0, y: 0, scale: 1 });
    (window as unknown as { hooks: Hooks }).hooks = {
      selection: () => shell.file?.history.selection ?? [],
      select: (ids) => {
        if (shell.file) shell.file.history.selection = ids;
        shell.refresh();
      },
      layout: (id) => shell.file?.document.layout.find((e) => e.id === id),
    };
  }, file);
});

const selection = (page: Page) => page.evaluate(() => (window as unknown as { hooks: Hooks }).hooks.selection());
const library = (page: Page) => page.getByRole("complementary", { name: "Shapes" });

async function at(page: Page, x: number, y: number): Promise<{ x: number; y: number }> {
  const r = await page.locator(".canvas").boundingBox();
  return { x: (r?.x ?? 0) + x, y: (r?.y ?? 0) + y };
}

test("the page does not scroll with the browser", async ({ page }) => {
  await expect(page.locator("html")).toHaveCSS("overscroll-behavior", "none");
  await expect(page.locator("#app")).toHaveCSS("overscroll-behavior", "none");
});

test("the outline lists elements back to front and a click selects", async ({ page }) => {
  await library(page).getByRole("tab", { name: "Outline" }).click();
  const rows = library(page).getByRole("option");
  await expect(rows).toHaveText(["Alpha", "Beta"]);
  await rows.nth(1).click();
  expect(await selection(page)).toEqual(["b"]);
  await expect(rows.nth(1)).toHaveAttribute("aria-selected", "true");
  await library(page).getByRole("tab", { name: "Shapes" }).click();
  await expect(library(page).getByRole("button", { name: "Rectangle", exact: true })).toBeVisible();
});

test("a right-click opens the selection menu and a ctrl-click does not", async ({ page }) => {
  const point = await at(page, 90, 65);
  await page.mouse.click(point.x, point.y, { button: "right" });
  const menu = page.getByRole("menu");
  await expect(menu.getByRole("menuitem", { name: "Delete" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await page.evaluate(() => { (window as unknown as { hooks: Hooks }).hooks.select(["a"]); });
  const other = await at(page, 280, 65);
  await page.keyboard.down("Control");
  await page.mouse.click(other.x, other.y);
  await page.keyboard.up("Control");
  await expect(page.getByRole("menu")).toHaveCount(0);
  expect(await selection(page)).toEqual(["a", "b"]);
});

test("the selection menu separates object, selection, arrange, and style actions", async ({ page }) => {
  const point = await at(page, 90, 65);
  await page.mouse.click(point.x, point.y, { button: "right" });
  const menu = page.getByRole("menu");
  await expect(menu.getByRole("separator")).toHaveCount(3);
  await expect(menu.locator('[role="separator"] + button')).toHaveText([
    /^Select inside/, /^Align left/, /^Copy style/,
  ]);
});

test("the selection menu keeps every action reachable in a short window", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 480 });
  const point = await at(page, 90, 65);
  await page.mouse.click(point.x, point.y, { button: "right" });
  const menu = page.getByRole("menu");
  await expect(menu.getByRole("menuitem", { name: "Paste style" })).toBeVisible();
  await menu.evaluate((panel) => { panel.scrollTop = panel.scrollHeight; });
  await expect(menu.getByRole("menuitem", { name: "Paste style" })).toBeInViewport({ ratio: 1 });
});

test("arming an alias presses only that tile", async ({ page }) => {
  const shapes = library(page);
  await shapes.getByRole("button", { name: "Class", exact: true }).click();
  await expect(shapes.getByRole("button", { name: "Class", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(shapes.getByRole("button", { name: "Rectangle", exact: true })).toHaveAttribute("aria-pressed", "false");
  await shapes.getByRole("button", { name: "Class", exact: true }).click();
  await expect(shapes.getByRole("button", { name: "Class", exact: true })).toHaveAttribute("aria-pressed", "false");
});

test("the element under the pointer is marked until it is selected", async ({ page }) => {
  const point = await at(page, 90, 65);
  await page.mouse.move(point.x, point.y);
  await expect(page.locator(".hover")).toHaveCount(1);
  await page.mouse.click(point.x, point.y);
  await expect(page.locator(".hover")).toHaveCount(0);
});

test("a drag snaps to another element's edge and draws a guide", async ({ page }) => {
  const from = await at(page, 90, 65);
  const to = await at(page, 186, 65);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await expect(page.locator(".guide")).toHaveCount(4);
  await page.mouse.up();
  await expect(page.locator(".guide")).toHaveCount(0);
  const layout = await page.evaluate(() => (window as unknown as { hooks: Hooks }).hooks.layout("a"));
  expect(layout?.x).toBe(140);
});

test("holding shift still moves the selection", async ({ page }) => {
  await page.evaluate(() => { (window as unknown as { hooks: Hooks }).hooks.select(["b"]); });
  const from = await at(page, 90, 65);
  const to = await at(page, 150, 65);
  await page.keyboard.down("Shift");
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 6 });
  await page.mouse.up();
  await page.keyboard.up("Shift");
  expect(await selection(page)).toEqual(["b", "a"]);
  const layout = await page.evaluate(() => (window as unknown as { hooks: Hooks }).hooks.layout("a"));
  expect(layout?.x).toBeGreaterThan(40);
});
