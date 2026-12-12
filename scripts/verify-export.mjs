import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const out = join(process.cwd(), "out");
for (const page of ["index.html", "home/index.html", ".nojekyll"]) {
  assert.ok(existsSync(join(out, page)), `Missing static Pages output: out/${page}`);
}

const assets = [
  "char-female.svg",
  "char-male.svg",
  "char-neutral.svg",
  "intro-gate.svg",
  "reveal-summit.svg",
  "trial-attention.svg",
  "trial-fruit.svg",
  "trial-strategist.svg",
  "trial-temple.svg",
  "washi-gold.svg",
];
for (const asset of assets) {
  assert.ok(existsSync(join(out, "images", asset)), `Missing static artwork: ${asset}`);
}

const repository = process.env.GITHUB_REPOSITORY?.split("/")[1];
if (process.env.GITHUB_ACTIONS === "true" && repository && !repository.endsWith(".github.io")) {
  const html = readFileSync(join(out, "index.html"), "utf8");
  assert.ok(html.includes(`/${repository}/_next/`), "Next.js assets are missing the GitHub Pages repository prefix");
}

console.log(`Static export verified: ${assets.length} artworks and both routes are present.`);
