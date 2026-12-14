import { expect, test, type Page } from "@playwright/test";

const good = `diagram version=1

node a "Alpha" shape=rect

layout {
  a x=10 y=20 w=100 h=50
}
`;

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

async function openEmptyLibrary(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const load = <T>(path: string) => import(path) as Promise<T>;
    const { MemoryStorage, MemoryVolume } = await load<typeof import("../src/storage/memory.ts")>("/src/storage/memory.ts");
    const { startShell } = await load<typeof import("../src/app/shell.ts")>("/src/app/shell.ts");
    const root = document.getElementById("app");
    if (!root) throw new Error("missing app root");
    const storage = new MemoryStorage({}, { volume: new MemoryVolume({ path: "/DrawIt", library: "/DrawIt" }) });
    await storage.claimSession();
    await startShell(root, storage, { show: "home" });
  });
}

test("an empty library offers the ways in and no project grid", async ({ page }) => {
  await openEmptyLibrary(page);
  await expect(page.getByRole("heading", { name: "Draw your first diagram" })).toBeVisible();
  await expect(page.getByText("~/DrawIt")).toBeVisible();
  await expect(page.getByRole("button", { name: "New diagram" })).toBeVisible();
  await expect(page.getByRole("button", { name: "New project" })).toBeVisible();
  await expect(page.locator(".first-run").getByRole("button", { name: "Open folder…" })).toBeVisible();
  await expect(page.locator(".first-run").getByRole("button", { name: "Import a file" })).toBeVisible();
  await expect(page.locator(".bar").getByRole("button", { name: "Import", exact: true })).toBeVisible();
  await expect(page.locator(".bar").getByRole("button", { name: "Open folder…" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Projects" })).toHaveCount(0);
  await expect(page.locator(".cards")).toHaveCount(0);
  await expect(page.locator(".first-run .mk-hero")).toBeVisible();
  await expect(page.locator(".bar .mk")).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator(".first-run .drift .sym").first()).toBeVisible();
  const before = await page.locator(".first-run .drift .sym").first().boundingBox();
  await expect.poll(async () => {
    const now = await page.locator(".first-run .drift .sym").first().boundingBox();
    return before && now ? Math.hypot(now.x - before.x, now.y - before.y) : 0;
  }).toBeGreaterThan(2);
});

test("all first-run actions can be reached by scrolling a short, narrow window", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 215 });
  await openEmptyLibrary(page);
  const actions = page.locator(".first-run .acts").getByRole("button");
  await expect(actions).toHaveCount(4);
  await page.mouse.move(180, 130);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => actions.evaluateAll((buttons) => buttons.every((button) => {
    const box = button.getBoundingClientRect();
    return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight
      && button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
  }))).toBe(true);
});

test("changing reduced motion stops and resumes the symbols on screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openEmptyLibrary(page);
  const symbol = page.locator(".first-run .drift .sym").first();
  const position = (): Promise<string> => symbol.evaluate((el: HTMLElement) => el.style.transform);
  const moving = await position();
  await expect.poll(position).not.toBe(moving);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const positions = await symbol.evaluate(async (el: HTMLElement) => {
    await new Promise(requestAnimationFrame);
    const samples = [];
    for (let i = 0; i < 8; i++) {
      await new Promise(requestAnimationFrame);
      samples.push(el.style.transform);
    }
    return samples;
  });
  expect(new Set(positions).size).toBe(1);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(position).not.toBe(positions[0]);
});

test("reduced motion leaves the first-run symbols still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(async () => {
    const load = <T>(path: string) => import(path) as Promise<T>;
    const { MemoryStorage, MemoryVolume } = await load<typeof import("../src/storage/memory.ts")>("/src/storage/memory.ts");
    const { startShell } = await load<typeof import("../src/app/shell.ts")>("/src/app/shell.ts");
    const root = document.getElementById("app");
    if (!root) throw new Error("missing app root");
    const storage = new MemoryStorage({}, { volume: new MemoryVolume({ path: "/DrawIt", library: "/DrawIt" }) });
    await storage.claimSession();
    await startShell(root, storage, { show: "home" });
  });
  const symbol = page.locator(".first-run .drift .sym").first();
  await expect(symbol).toBeVisible();
  const before = await symbol.boundingBox();
  await page.waitForTimeout(700);
  const after = await symbol.boundingBox();
  expect(before && after && Math.hypot(after.x - before.x, after.y - before.y)).toBeLessThan(1);
});

test("a new diagram from home opens the draft it creates", async ({ page }) => {
  await page.evaluate(async () => {
    const load = <T>(path: string) => import(path) as Promise<T>;
    const { MemoryStorage, MemoryVolume } = await load<typeof import("../src/storage/memory.ts")>("/src/storage/memory.ts");
    const { startShell } = await load<typeof import("../src/app/shell.ts")>("/src/app/shell.ts");
    const root = document.getElementById("app");
    if (!root) throw new Error("missing app root");
    const storage = new MemoryStorage({}, { volume: new MemoryVolume({ path: "/DrawIt", library: "/DrawIt" }) });
    await storage.claimSession();
    await startShell(root, storage, { show: "home" });
  });
  await page.getByRole("button", { name: "New diagram" }).click();
  await expect(page.locator(".name")).toHaveText("Untitled.drawit.kdl");
  await expect(page.getByRole("heading", { name: "Draw your first diagram" })).toHaveCount(0);
});

test("home shows a card per project, its latest diagram, and the library's recent diagrams", async ({ page }) => {
  await page.evaluate(async (text) => {
    const load = <T>(path: string) => import(path) as Promise<T>;
    const { MemoryStorage, MemoryVolume } = await load<typeof import("../src/storage/memory.ts")>("/src/storage/memory.ts");
    const { startShell } = await load<typeof import("../src/app/shell.ts")>("/src/app/shell.ts");
    const root = document.getElementById("app");
    if (!root) throw new Error("missing app root");
    const volume = new MemoryVolume({
      path: "/DrawIt",
      library: "/DrawIt",
      folders: ["Demo", "Drafts", "Broken", "Huge"],
      files: {
        "Demo/network.drawit.kdl": text,
        "Drafts/Untitled 2.drawit.kdl": text,
        "Broken/bad.drawit.kdl": "diagram {\n",
        "Huge/big.drawit.kdl": " ".repeat(1024 * 1024 + 1),
      },
      places: {
        "/DrawIt/Demo": { files: { "network.drawit.kdl": text } },
        "/DrawIt/Drafts": { files: { "Untitled 2.drawit.kdl": text } },
      },
    });
    const storage = new MemoryStorage({}, { volume });
    await storage.claimSession();
    await storage.patchPreferences({ recent: { "/DrawIt": ["Drafts/Untitled 2.drawit.kdl", "Demo/network.drawit.kdl"] } });
    await startShell(root, storage, { show: "home" });
  }, good);
  const demo = page.getByRole("button", { name: "Demo" });
  await expect(demo).toBeVisible();
  await expect(demo).toContainText("1 diagram");
  await expect(demo.locator("svg.thumb")).toBeVisible();
  await expect(demo.locator(".file-icon")).toHaveCount(0);
  await expect(demo.locator(".th")).toHaveAttribute("title", "network");
  const broken = page.getByRole("button", { name: "Broken" });
  await expect(broken).toContainText("Can't open this file");
  await expect(broken.locator(".th")).toHaveAttribute("title", /line \d+, column \d+/);
  await expect(page.getByRole("button", { name: "Huge" })).toContainText("Too large to preview");
  await expect(page.getByRole("heading", { name: "Recent" })).toBeVisible();
  await expect(page.locator(".bar .mk")).toBeVisible();
  await expect(page.locator(".drift")).toHaveCount(0);
  await page.getByRole("button", { name: "Untitled 2" }).click();
  await expect(page.locator('g[data-id="a"] text')).toHaveText("Alpha");
  await expect(page.locator(".bar .mk")).toBeVisible();
  await expect(page.locator(".listing")).toBeHidden();
  await page.getByRole("button", { name: "Home" }).click();
  await expect(page.getByRole("heading", { name: "Drafts" })).toBeVisible();
  await expect(page.locator(".bar .mk")).toBeVisible();
  await expect(page.locator(".drift")).toHaveCount(0);
});

test("an empty project shows the moving symbols", async ({ page }) => {
  await page.evaluate(async () => {
    const load = <T>(path: string) => import(path) as Promise<T>;
    const { MemoryStorage, MemoryVolume } = await load<typeof import("../src/storage/memory.ts")>("/src/storage/memory.ts");
    const { startShell } = await load<typeof import("../src/app/shell.ts")>("/src/app/shell.ts");
    const root = document.getElementById("app");
    if (!root) throw new Error("missing app root");
    const storage = new MemoryStorage({}, {
      volume: new MemoryVolume({
        path: "/DrawIt/Home network",
        library: "/DrawIt",
        places: { "/DrawIt/Home network": { files: {} } },
      }),
    });
    await storage.claimSession();
    await startShell(root, storage, { show: "landing" });
  });
  await expect(page.getByRole("heading", { name: "Home network" })).toBeVisible();
  await expect(page.locator(".bar .mk")).toBeVisible();
  await expect(page.locator(".listing > .drift .sym").first()).toBeVisible();
  const before = await page.locator(".listing > .drift .sym").first().boundingBox();
  await expect.poll(async () => {
    const now = await page.locator(".listing > .drift .sym").first().boundingBox();
    return before && now ? Math.hypot(now.x - before.x, now.y - before.y) : 0;
  }).toBeGreaterThan(2);
});

test("symbols move again when the last open diagram has been removed from the project", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(async () => {
    const load = <T>(path: string) => import(path) as Promise<T>;
    const { MemoryStorage, MemoryVolume } = await load<typeof import("../src/storage/memory.ts")>("/src/storage/memory.ts");
    const { startShell } = await load<typeof import("../src/app/shell.ts")>("/src/app/shell.ts");
    const root = document.getElementById("app");
    if (!root) throw new Error("missing app root");
    const volume = new MemoryVolume({ path: "/DrawIt/Demo", library: "/DrawIt", places: { "/DrawIt": { folders: ["Demo"] } } });
    const storage = new MemoryStorage({}, { volume });
    await storage.claimSession();
    await startShell(root, storage, { show: "landing" });
    Object.assign(window, { removeDiagram: () => { storage.remove("Transient.drawit.kdl"); } });
  });
  await page.getByRole("button", { name: "New diagram", exact: true }).click();
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("Transient");
  await page.getByRole("button", { name: "Create", exact: true }).click();
  const home = page.locator(".pill").getByRole("button", { name: "Home", exact: true });
  await expect(home).toBeVisible();
  await page.evaluate(() => { (window as unknown as { removeDiagram(): void }).removeDiagram(); });
  await home.click();
  await expect(page.getByText("No .drawit.kdl files in this folder.")).toBeVisible();
  const symbol = page.locator(".listing > .drift .sym").first();
  const position = (): Promise<string> => symbol.evaluate((el: HTMLElement) => el.style.transform);
  const initial = await position();
  await expect.poll(position).not.toBe(initial);
});

test("a delayed project refresh cannot repaint Home after leaving the project", async ({ page }) => {
  await page.evaluate(async (text) => {
    const load = <T>(path: string) => import(path) as Promise<T>;
    const { MemoryStorage, MemoryVolume } = await load<typeof import("../src/storage/memory.ts")>("/src/storage/memory.ts");
    const { startShell } = await load<typeof import("../src/app/shell.ts")>("/src/app/shell.ts");
    const root = document.getElementById("app");
    if (!root) throw new Error("missing app root");
    const volume = new MemoryVolume({
      path: "/DrawIt/Demo", library: "/DrawIt",
      files: { "network.drawit.kdl": text },
      places: { "/DrawIt": { folders: ["Demo"] } },
    });
    const storage = new MemoryStorage({}, { volume });
    await storage.claimSession();
    await startShell(root, storage, { show: "landing" });
    Object.assign(window, { projectStorage: storage });
  }, good);
  await page.getByRole("button", { name: "network", exact: true }).click();
  const editorHome = page.locator(".pill").getByRole("button", { name: "Home", exact: true });
  await expect(editorHome).toBeVisible();
  await page.evaluate(() => {
    const w = window as unknown as {
      projectStorage: import("../src/storage/memory.ts").MemoryStorage;
      waitingForPrefs: boolean;
      releasePrefs: () => void;
    };
    const storage = w.projectStorage;
    storage.remove("network.drawit.kdl");
    const readPreferences = storage.readPreferences.bind(storage);
    const gate = new Promise<void>((resolve) => { w.releasePrefs = resolve; });
    storage.readPreferences = async () => {
      storage.readPreferences = readPreferences;
      w.waitingForPrefs = true;
      await gate;
      return readPreferences();
    };
  });
  await editorHome.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { waitingForPrefs: boolean }).waitingForPrefs)).toBe(true);
  await page.locator(".listing").getByRole("button", { name: "Home", exact: true }).click();
  const projects = page.getByRole("heading", { name: "Projects", exact: true });
  await expect(projects).toBeVisible();
  await page.evaluate(async () => {
    (window as unknown as { releasePrefs(): void }).releasePrefs();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  await expect(projects).toBeVisible();
  await expect(page.locator(".listing .drift")).toHaveCount(0);
});

test("cards off the screen are not drawn until they scroll into view", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 500 });
  await page.evaluate(async (text) => {
    const load = <T>(path: string) => import(path) as Promise<T>;
    const { MemoryStorage, MemoryVolume } = await load<typeof import("../src/storage/memory.ts")>("/src/storage/memory.ts");
    const { startShell } = await load<typeof import("../src/app/shell.ts")>("/src/app/shell.ts");
    const root = document.getElementById("app");
    if (!root) throw new Error("missing app root");
    const files: Record<string, string> = {};
    const folders: string[] = [];
    for (let i = 0; i < 24; i += 1) {
      const name = `P${String(i).padStart(2, "0")}`;
      folders.push(name);
      files[`${name}/a.drawit.kdl`] = text;
    }
    const storage = new MemoryStorage({}, { volume: new MemoryVolume({ path: "/DrawIt", library: "/DrawIt", folders, files }) });
    await storage.claimSession();
    let reads = 0;
    const read = storage.read.bind(storage);
    storage.read = (path) => {
      reads += 1;
      return read(path);
    };
    (window as unknown as { hooks: { reads(): number } }).hooks = { reads: () => reads };
    await startShell(root, storage, { show: "home" });
  }, good);
  await expect(page.locator("svg.thumb").first()).toBeVisible();
  const before = await page.evaluate(() => (window as unknown as { hooks: { reads(): number } }).hooks.reads());
  expect(before).toBeGreaterThan(0);
  expect(before).toBeLessThan(24);
  await page.getByRole("button", { name: "P23" }).scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => (window as unknown as { hooks: { reads(): number } }).hooks.reads())).toBeGreaterThan(before);
});
