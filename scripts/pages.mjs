/**
 * Builds the site as plain files for GitHub Pages.
 *   npm run build:pages     writes the site to dist-pages/
 *   npm run publish:pages   builds, then replaces the gh-pages branch
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import sharp from "sharp";

const root = join(import.meta.dirname, ".."), built = join(root, ".next-pages"), out = join(root, "dist-pages");
const run = (cmd, args, opt = {}) => execFileSync(cmd, args, { cwd: root, stdio: "inherit", ...opt });
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).trim();
const WIDTHS = [320, 640, 960, 1440, 1920]; // same as next.config.ts

const remote = git("remote", "get-url", "origin");
const [, owner, repo] = remote.match(/github\.com[:/]([^/]+)\/(.+?)(?:\.git)?$/) ?? [];
if (!repo) throw new Error(`origin is not a GitHub repository: ${remote}`);
const base = process.env.PAGES_BASE ?? `/${repo}`, url = process.env.PAGES_URL ?? `https://${owner}.github.io${base}`;

rmSync(built, { recursive: true, force: true }); rmSync(out, { recursive: true, force: true });
run("npx", ["next", "build"], { env: { ...process.env, NEXT_PUBLIC_SERVERLESS: "1", NEXT_PUBLIC_BASE_PATH: base, NEXT_PUBLIC_SITE_URL: url } });
cpSync(built, out, { recursive: true });

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const images = walk(join(root, "public/media")).filter((f) => /\.(png|jpe?g)$/.test(f));
await Promise.all(images.map(async (f) => {
  const stem = join(out, "img", relative(join(root, "public"), f).replace(/\.\w+$/, ""));
  mkdirSync(dirname(stem), { recursive: true });
  for (const width of WIDTHS) await sharp(f).resize({ width, withoutEnlargement: true }).webp({ quality: 80, alphaQuality: 90 }).toFile(`${stem}-${width}.webp`);
}));
writeFileSync(join(out, ".nojekyll"), ""); // Jekyll would drop the _next folder
if (!existsSync(join(out, "index.html"))) throw new Error("The build produced no index.html");
console.log(`\nBuilt for ${url} in dist-pages/ (${images.length} images at ${WIDTHS.length} sizes)`);

if (process.argv.includes("--publish")) {
  // One commit, replaced every time, so old films do not pile up in the repository.
  const dir = mkdtempSync(join(tmpdir(), "pages-")), at = { cwd: dir };
  try {
    cpSync(out, dir, { recursive: true });
    run("git", ["init", "-q", "-b", "gh-pages"], at);
    run("git", ["add", "-A"], at);
    run("git", ["commit", "-q", "-m", `Publish ${git("rev-parse", "--short", "HEAD")}`], at);
    run("git", ["push", "-q", "--force", remote, "gh-pages"], at);
  } finally { rmSync(dir, { recursive: true, force: true }); }
  console.log(`Published. Live in a minute or two at ${url}/`);
}
