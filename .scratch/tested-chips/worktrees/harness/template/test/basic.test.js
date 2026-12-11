import test from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { registry } from "../src/registry.js";

test("registry commands work", () => {
  assert.equal(registry.upper("a"), "A");
  assert.equal(registry.lower("A"), "a");
});
test("registry keys are sorted", () => {
  const k = Object.keys(registry);
  assert.deepEqual(k, [...k].sort());
});
test("README lists every registry command", () => {
  const rd = readFileSync("README.md", "utf8");
  for (const k of Object.keys(registry)) assert.ok(rd.includes(`| ${k} |`), k + " missing in README");
});
test("package version matches the top CHANGELOG heading", () => {
  const v = JSON.parse(readFileSync("package.json", "utf8")).version;
  const top = readFileSync("CHANGELOG.md", "utf8").match(/^## (\S+)/m)[1];
  assert.equal(top, v);
});
test("deps.lock is current", async () => {
  const { spawnSync } = await import("node:child_process");
  assert.equal(spawnSync("node", ["scripts/lock.mjs", "--check"]).status, 0);
});
