// Repo formatter: rewrites files in place. Sorts the import lines and the registry entries
// in src/registry.js, sorts the command rows in README.md, strips trailing spaces, ends files with one newline.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const w = (f, t) => writeFileSync(f, t);
let reg = readFileSync("src/registry.js", "utf8").replace(/\r\n/g, "\n");
const lines = reg.split("\n");
const imports = lines.filter((l) => l.startsWith("import ")).sort();
const entries = lines.filter((l) => /^  \w+,$/.test(l)).sort();
w("src/registry.js", imports.join("\n") + "\n\nexport const registry = {\n" + entries.join("\n") + "\n};\n");
let rd = readFileSync("README.md", "utf8").replace(/\r\n/g, "\n").split("\n");
const rows = rd.filter((l) => /^\| \w+ \|/.test(l) && !l.startsWith("| Command"));
const first = rd.findIndex((l) => /^\| \w+ \|/.test(l) && !l.startsWith("| Command"));
const head = rd.slice(0, first);
w("README.md", head.concat(rows.sort()).join("\n") + "\n");
for (const f of readdirSync("src/commands")) {
  const p = "src/commands/" + f;
  w(p, readFileSync(p, "utf8").replace(/[ \t]+$/gm, "").replace(/\s*$/, "\n"));
}
console.log("formatted");
