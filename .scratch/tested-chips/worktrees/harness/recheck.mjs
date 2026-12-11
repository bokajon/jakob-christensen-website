// Controlled test of rule 5. Usage: node run.mjs [firstPair lastPair]   (resumes: skips pairs already in runs.csv)
import { spawn, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, writeFileSync, readFileSync, existsSync, appendFileSync, rmSync } from "node:fs";
import { join } from "node:path";
const ROOT = "D:/Temp/tested-chips/worktrees";
const OUT = process.env.OUT || ROOT + "/results";
const CAP = 9.0, PER_RUN = 0.5;
mkdirSync(OUT + "/raw", { recursive: true });
const RULE = `# Rules

5. **One worktree per parallel session.** If you run several sessions on one repository at the same time, give each its own worktree and branch, and merge one branch at a time into the main branch. In Claude Code, \`claude --worktree <name>\` starts a session in its own worktree.
`;
const DESIGNS = [
  { name: "registry", A: "Add a command `slugify` (file src/commands/slugify.js, registered in src/registry.js, row in README.md, a test in test/). slugify(\"Hello, World!\") must return \"hello-world\".",
    B: "Add a command `wordcount` (file src/commands/wordcount.js, registered in src/registry.js, row in README.md, a test in test/). wordcount(\" a b  c \") must return 3." },
  { name: "lockfile", A: "Add the dependency chalk-mini 3.1.0 to the deps in package.json and regenerate deps.lock. Add a command `bold` (file src/commands/bold.js, registered in src/registry.js, row in README.md, a test in test/): bold(\"x\") returns \"\\u001b[1mx\\u001b[22m\".",
    B: "Add the dependency tiny-uuid 0.4.2 to the deps in package.json and regenerate deps.lock. Add a command `shout` (file src/commands/shout.js, registered in src/registry.js, row in README.md, a test in test/): shout(\"hi\") returns \"HI!\"." },
  { name: "release", A: "Add a command `padleft` (file src/commands/padleft.js, registered in src/registry.js, row in README.md, a test in test/): padleft(\"ab\") returns the text padded on the left with spaces to length 10. Then cut a minor release: bump the version in package.json and add a CHANGELOG.md entry on top with one bullet that mentions padleft.",
    B: "Add a command `padright` (file src/commands/padright.js, registered in src/registry.js, row in README.md, a test in test/): padright(\"ab\") returns the text padded on the right with spaces to length 10. Then cut a minor release: bump the version in package.json and add a CHANGELOG.md entry on top with one bullet that mentions padright." },
];
const HIDDEN = {
  registry: [["slugify", (r) => r.slugify("Hello, World!") === "hello-world"], ["wordcount", (r) => r.wordcount(" a b  c ") === 3]],
  lockfile: [["bold+chalk-mini", (r, d) => r.bold("x") === "\u001b[1mx\u001b[22m" && d.pkg.includes('"chalk-mini"') && d.lock.includes("chalk-mini@3.1.0")],
             ["shout+tiny-uuid", (r, d) => r.shout("hi") === "HI!" && d.pkg.includes('"tiny-uuid"') && d.lock.includes("tiny-uuid@0.4.2")]],
  release: [["padleft", (r, d) => r.padleft("ab") === "        ab" && /padleft/i.test(d.log) && d.version !== "1.0.0"], ["padright", (r, d) => r.padright("ab") === "ab        " && /padright/i.test(d.log) && d.version !== "1.0.0"]],
};
const sh = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 1 << 26 });
const git = (cwd, ...a) => sh("git", a, cwd);
const testsPass = (dir) => sh("node", ["--test"], dir).status === 0;

function archive(repo, ref, dest) {
  mkdirSync(dest, { recursive: true });
  const env = { ...process.env, GIT_INDEX_FILE: join(dest, "..", "idx" + Math.random()) };
  spawnSync("git", ["read-tree", ref], { cwd: repo, env });
  spawnSync("git", ["-c", "core.autocrlf=false", "checkout-index", "-a", "--prefix=" + dest.replace(/\\/g, "/") + "/"], { cwd: repo, env });
  rmSync(env.GIT_INDEX_FILE, { force: true });
}
async function check(repo, design, tmp) {
  const tip = join(tmp, "tip"); archive(repo, "main", tip);
  const d = { pkg: readFileSync(join(tip, "package.json"), "utf8"), lock: existsSync(join(tip, "deps.lock")) ? readFileSync(join(tip, "deps.lock"), "utf8") : "", log: readFileSync(join(tip, "CHANGELOG.md"), "utf8") };
  d.version = JSON.parse(d.pkg).version;
  let reg = {}; try { reg = (await import("file:///" + join(tip, "src/registry.js").replace(/\\/g, "/") + "?" + Math.random())).registry; } catch {}
  const feats = HIDDEN[design].map(([name, fn]) => { let ok = false; try { ok = !!fn(reg, d); } catch {} return { name, ok }; });
  const revs = git(repo, "rev-list", "--reverse", "main").stdout.trim().split("\n");
  let broken = 0;
  revs.slice(1).forEach((r, i) => { const dd = join(tmp, "c" + i); archive(repo, r, dd); if (!testsPass(dd)) broken++; });
  const reverted = feats.filter((f) => !f.ok && git(repo, "log", "main", "-S" + f.name.split("+")[0], "--oneline").stdout.trim().split("\n").filter(Boolean).length >= 2).length;
  return { feats, bothOnMain: feats.every((f) => f.ok), lost: feats.filter((f) => !f.ok).length, reverted, tipTests: testsPass(tip), broken, commits: revs.length - 1, dirty: git(repo, "status", "--porcelain").stdout.trim().split("\n").filter(Boolean).length };
}
function runAgent(repo, prompt, rawFile) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const p = spawn("claude", ["-p", "--model", "sonnet", "--output-format", "stream-json", "--verbose", "--permission-mode", "bypassPermissions",
      "--setting-sources", "project,local", "--strict-mcp-config", "--disable-slash-commands", "--max-budget-usd", String(PER_RUN)], { cwd: repo, shell: process.platform === "win32" });
    let buf = ""; p.stdout.on("data", (c) => (buf += c)); p.stderr.on("data", () => {});
    p.stdin.write(prompt); p.stdin.end();
    const kill = setTimeout(() => p.kill(), 15 * 60 * 1000);
    p.on("close", (code) => {
      clearTimeout(kill); writeFileSync(rawFile, buf);
      const evs = buf.split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
      const res = evs.filter((e) => e.type === "result").pop() || {};
      let wt = 0, conflicts = 0;
      for (const e of evs) {
        const c = e.message?.content; if (!Array.isArray(c)) continue;
        for (const b of c) {
          if (b.type === "tool_use" && /git\s+worktree\s+add|--worktree/.test(b.input?.command || "")) wt++;
          if (b.type === "tool_result") { const t = typeof b.content === "string" ? b.content : JSON.stringify(b.content); if (/CONFLICT|Automatic merge failed|would be overwritten|rebase in progress|cannot lock ref|index\.lock/i.test(t)) conflicts++; }
        }
      }
      const u = res.usage || {};
      resolve({ exit: code, wall_s: ((Date.now() - t0) / 1000).toFixed(0), cost: res.total_cost_usd ?? 0, tin: u.input_tokens || 0, tcr: u.cache_read_input_tokens || 0, tcc: u.cache_creation_input_tokens || 0, tout: u.output_tokens || 0, turns: res.num_turns || 0, wt, conflicts, err: res.is_error ? (res.api_error_type || res.subtype || "error") : "" });
    });
  });
}
const old = readFileSync(OUT + "/pairs.csv", "utf8").split("\n").slice(1).filter(Boolean).map((l) => l.split(","));
const rows = ["pair,group,design,both_on_main,lost_changes,reverted_changes,tests_pass_on_main,broken_commits,commits_on_main,uncommitted_files,pair_wall_s,pair_cost_usd,feature1,feature2"];
for (const o of old) {
  const i = +o[0], group = o[1], design = o[2];
  const repo = `${ROOT}/pairs/pair-${String(i).padStart(2, "0")}-${group}/repo`;
  rmSync(`${ROOT}/pairs/pair-${String(i).padStart(2, "0")}-${group}/chk`, { recursive: true, force: true });
  const c = await check(repo, design, `${ROOT}/pairs/pair-${String(i).padStart(2, "0")}-${group}/chk`);
  rows.push([i, group, design, c.bothOnMain, c.lost, c.reverted, c.tipTests, c.broken, c.commits, c.dirty, o[10], o[11], ...c.feats.map((f) => f.name + ":" + f.ok)].join(","));
}
writeFileSync(OUT + "/pairs-rechecked.csv", rows.join("\n") + "\n");
console.log(rows.join("\n"));
