import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const here = import.meta.dirname;
const repo = fileURLToPath(new URL("../", import.meta.url));
const web = join(repo, "web");
const requireWeb = createRequire(join(web, "package.json"));
const { chromium, expect } = requireWeb("@playwright/test");
const editorViewport = { width: 1440, height: 880 };
const captureDate = new Date("2026-01-08T12:00:00Z");
const release = { project: "Engineering", diagram: "Release pipeline" };
const orders = { project: "Storefront", diagram: "Order flow" };

function seedLibrary(home) {
  for (const { project, diagram } of [release, orders]) {
    const folder = join(home, "DrawIt", project);
    const name = `${diagram}.drawit.kdl`;
    mkdirSync(folder, { recursive: true });
    const file = join(folder, name);
    copyFileSync(join(here, "fixtures", name), file);
    utimesSync(file, captureDate, captureDate);
    utimesSync(folder, captureDate, captureDate);
  }
}

async function serverAddress(stdout) {
  const lines = createInterface({ input: stdout });
  const timer = setTimeout(() => lines.close(), 10_000);
  try {
    for await (const line of lines) {
      const url = / at (http:\/\/127\.0\.0\.1:\d+\/#\S+)$/.exec(line)?.[1];
      if (url) return url;
    }
    throw new Error("DrawIt did not print its local address.");
  } finally {
    clearTimeout(timer);
    lines.close();
  }
}

async function capture(url) {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 880, height: 300 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
      colorScheme: "light",
      locale: "en-US",
      timezoneId: "UTC",
    });
    const shots = new Map();
    const captureShot = async (name, clip) => {
      await page.mouse.move(1, 1);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
      shots.set(name, await page.screenshot({ animations: "disabled", clip }));
    };
    const button = (name) => page.getByRole("button", { name, exact: true });
    const element = (id) => page.locator(`.canvas .elements [data-id="${id}"]`);
    const open = async ({ project, diagram }, id) => {
      await button(project).click();
      await button(diagram).click();
      await expect(element(id)).toBeVisible();
    };

    await page.clock.setFixedTime(captureDate);
    await page.goto(url);
    await expect(page.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();
    for (const { project } of [release, orders]) {
      await expect(button(project).locator("svg.thumb")).toBeVisible();
    }
    await captureShot("projects");

    await page.setViewportSize(editorViewport);
    await open(release, "title");
    await captureShot("editor");
    await captureShot("shape-library", { x: 0, y: 0, width: 880, height: 565 });

    await element("fail").getByText("No", { exact: true }).click();
    await expect(page.locator(".canvas [data-id='select-fail']")).toBeAttached();
    await expect(page.locator(".canvas [data-end='from']")).toBeVisible();
    await captureShot("connectors", { x: 252, y: 360, width: 960, height: 365 });

    await element("release").getByText("Publish release", { exact: true }).click();
    await expect(page.locator(".canvas [data-id='select-release']")).toBeVisible();
    await captureShot("style-panel", { x: 905, y: 283, width: 535, height: 580 });

    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 1240, height: 700 });
    await page.keyboard.press("Shift+Digit1");
    await page.keyboard.press("h");
    await expect(button("Hand")).toHaveAttribute("aria-pressed", "true");
    await button("Zoom out").click();
    await page.getByRole("checkbox", { name: "Grid", exact: true }).check();
    await captureShot("canvas-navigation", { x: 224, y: 37, width: 1016, height: 663 });

    await page.setViewportSize(editorViewport);
    await page.getByRole("checkbox", { name: "Grid", exact: true }).uncheck();
    await button("Home").click();
    await expect(page.getByRole("heading", { name: release.project, exact: true })).toBeVisible();
    await button("Home").click();
    await open(orders, "orders");
    await captureShot("order-flow", { x: 540, y: 278, width: 584, height: 360 });
    return shots;
  } finally {
    await browser.close();
  }
}

execFileSync(process.execPath, [join(web, "node_modules", "vite", "bin", "vite.js"), "build"], {
  cwd: web,
  stdio: "inherit",
});
const temp = mkdtempSync(join(tmpdir(), "drawit-screenshots-"));
try {
  const home = join(temp, "home");
  seedLibrary(home);
  const binary = join(temp, process.platform === "win32" ? "drawit.exe" : "drawit");
  execFileSync("go", ["build", "-o", binary, "./cmd/drawit"], { cwd: repo, stdio: "inherit" });
  const server = spawn(binary, ["-no-browser"], {
    env: { ...process.env, HOME: home, XDG_CONFIG_HOME: join(home, ".config"), USERPROFILE: home, APPDATA: join(home, "AppData") },
    stdio: ["ignore", "pipe", "inherit"],
  });
  const closed = once(server, "close");
  try {
    const url = await Promise.race([
      serverAddress(server.stdout),
      closed.then(([code]) => { throw new Error(`DrawIt stopped before capture (exit ${code}).`); }),
    ]);
    const shots = await capture(url);
    const dir = join(here, "src", "screenshots");
    mkdirSync(dir, { recursive: true });
    for (const [name, png] of shots) {
      const file = `site/src/screenshots/${name}.png`;
      writeFileSync(join(repo, file), png);
      console.log(file);
    }
  } finally {
    server.kill();
    await closed;
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
