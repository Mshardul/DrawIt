import { copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pages = ["index.html"];
const assets = ["style.css"];

export function build({ name, outDir }) {
  mkdirSync(outDir, { recursive: true });
  const example = readFileSync(join(here, "fixtures", "Order flow.drawit.kdl"), "utf8")
    .trimEnd().replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  for (const page of pages) {
    const source = readFileSync(join(here, "src", page), "utf8");
    const html = source.replaceAll("{{NAME}}", () => name).replace("{{ORDER_FLOW}}", () => example);
    writeFileSync(join(outDir, page), html);
  }
  for (const asset of assets) {
    copyFileSync(join(here, "src", asset), join(outDir, asset));
  }
  cpSync(join(here, "src", "screenshots"), join(outDir, "screenshots"), { recursive: true });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  build({ name: process.env.SITE_NAME ?? "DrawIt", outDir: join(here, "dist") });
}
