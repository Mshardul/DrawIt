import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { build } from "./build.mjs";

const out = () => mkdtempSync(join(tmpdir(), "site-"));

test("the product name is substituted in every page", () => {
  const dir = out();
  build({ name: "Sketchy", outDir: dir });
  const html = readFileSync(join(dir, "index.html"), "utf8");
  assert.match(html, /Sketchy/);
  assert.doesNotMatch(html, /\{\{/);
});

test("the stylesheet is copied next to the page", () => {
  const dir = out();
  build({ name: "DrawIt", outDir: dir });
  assert.ok(readdirSync(dir).includes("style.css"));
});

test("the page loads nothing from another origin", () => {
  const dir = out();
  build({ name: "DrawIt", outDir: dir });
  const html = readFileSync(join(dir, "index.html"), "utf8");
  const css = readFileSync(join(dir, "style.css"), "utf8");
  assert.doesNotMatch(html, /(src|href)="https?:\/\/(?!github\.com)/);
  assert.doesNotMatch(css, /url\(\s*["']?https?:/);
});

test("the download button points at the latest release", () => {
  const dir = out();
  build({ name: "DrawIt", outDir: dir });
  const html = readFileSync(join(dir, "index.html"), "utf8");
  assert.match(html, /github\.com\/Mshardul\/DrawIt\/releases\/latest/);
});

test("the hero, five features and file example have local screenshots with alt text", () => {
  const dir = out();
  build({ name: "DrawIt", outDir: dir });
  const html = readFileSync(join(dir, "index.html"), "utf8");
  assert.doesNotMatch(html, /Screenshot:/);
  const shots = [...html.matchAll(/<img\b[^>]*>/g)].map(([image]) => ({
    path: image.match(/\bsrc="(screenshots\/[\w-]+\.png)"/)?.[1],
    alt: image.match(/\balt="([^"]+)"/)?.[1],
    width: Number(image.match(/\bwidth="(\d+)"/)?.[1]),
    height: Number(image.match(/\bheight="(\d+)"/)?.[1]),
  }));
  assert.equal(shots.length, 7);
  assert.doesNotMatch(html, /<div class="shot\b/);
  assert.equal(new Set(shots.map(({ path }) => path)).size, shots.length);
  for (const { path, alt, width, height } of shots) {
    assert.ok(path);
    assert.ok(alt?.trim(), `${path} has alt text`);
    const png = readFileSync(join(dir, path));
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", path);
    assert.equal(png.readUInt32BE(16), width, path);
    assert.equal(png.readUInt32BE(20), height, path);
  }
});

test("the README shares the website's hero screenshot", () => {
  const dir = out();
  build({ name: "DrawIt", outDir: dir });
  const html = readFileSync(join(dir, "index.html"), "utf8");
  const hero = html.match(/<img\b[^>]*\bsrc="(screenshots\/[\w-]+\.png)"/)?.[1];
  assert.ok(hero);
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const screenshots = [...readme.matchAll(/!\[([^\]]+)\]\(([^)]+)\)/g)];
  assert.ok(screenshots.some(([, alt, path]) => alt.trim() && path === `site/src/${hero}`));
});

test("the published file example uses the screenshot's diagram source", () => {
  const dir = out();
  build({ name: "DrawIt", outDir: dir });
  const html = readFileSync(join(dir, "index.html"), "utf8");
  const example = html.match(/aria-label="Example diagram file"><code>([\s\S]+?)<\/code>/)?.[1];
  const fixture = readFileSync(new URL("./fixtures/Order%20flow.drawit.kdl", import.meta.url), "utf8");
  assert.equal(example?.replaceAll("&lt;", "<").replaceAll("&amp;", "&"), fixture.trimEnd());
});
