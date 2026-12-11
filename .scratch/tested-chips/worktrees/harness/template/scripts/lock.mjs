// Regenerates deps.lock from package.json (whole file is rewritten). `--check` fails if deps.lock is stale.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const out = Object.entries(pkg.deps).sort(([a], [b]) => a.localeCompare(b))
  .map(([n, v]) => `${n}@${v} ${createHash("sha1").update(n + v).digest("hex").slice(0, 10)}`).join("\n") + "\n";
if (process.argv.includes("--check")) {
  let cur = ""; try { cur = readFileSync("deps.lock", "utf8"); } catch {}
  if (cur !== out) { console.error("deps.lock is stale"); process.exit(1); }
} else { writeFileSync("deps.lock", out); console.log("locked"); }
