// Offline examples for a prose skill. This models the intended behavior, not model invocation.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const skill = readFileSync("public/agent-skills/badge/SKILL.md", "utf8");
const page = readFileSync("tools/skill-pages/badge.html", "utf8");
for (const source of [skill, page]) {
  for (const example of ["$badge name Windmill", "💡 Lighting · Windmill", "💡 Lighting · Harbor"]) {
    assert.ok(source.includes(example), example);
  }
}
const join = skill.match(/join the base and label with exactly `([^`]+)`/)[1];
assert.equal(join, " · ");
const placeholders = skill.match(/generic placeholder such as (.*?)\./)[1].split(/, | or /);
const segmenter = new Intl.Segmenter();
const chat = {id: 1, title: "Lighting", emoji: "💡", detail: "Windmill", active: true};
function simulate(command, rows = [chat], installed = true) {
  const result = {writes: [], proposals: [], failed: 0, skipped: 0};
  if (!installed) return result;
  const preview = command === "$badge preview";
  const sidebar = preview || ["$badge all", "Badge All"].includes(command);
  const auto = ["$badge auto", "Badge Auto"].includes(command);
  const label = command.match(/^\$badge name ([^·\n]+)$/)?.[1];
  if (!sidebar && !auto && !label && !["$badge", "Add a role emoji to this chat"].includes(command)) return result;
  const seen = new Set();
  for (const r of rows) {
    const key = [r.host || "local",r.id].join("/");
    if (seen.has(key) || (!sidebar && r.id !== 1)) continue;
    seen.add(key);
    if (!r.active || r.source === "chatgpt" || r.private || r.optOut) { result.skipped++; continue; }
    const tick = r.title.startsWith("✓") ? "✓ " : "";
    const title = r.title.replace(/^✓\s*/, "");
    const first = segmenter.segment(title)[Symbol.iterator]().next().value?.segment || "";
    const existing = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(first) ? first : "";
    const role = existing || r.emoji;
    const words = title.slice(existing.length).trimStart();
    let base = !words || placeholders.includes(words) ? r.taskTitle : words;
    if (!role || !base || (auto && !r.detail)) { result.skipped++; continue; }
    const extra = auto ? r.detail : label;
    if (extra && !base.includes(join) && !base.toLowerCase().includes(extra.toLowerCase())) base += join + extra;
    const proposed = tick + role + " " + base;
    if (proposed === r.title) continue;
    if (preview || r.noTools) { result.proposals.push(proposed); continue; }
    if (r.changed || r.archivedSinceRead) { result.skipped++; continue; }
    if (r.readbackMismatch) result.failed++;
    else result.writes.push(proposed);
  }
  return result;
}
const natural = "Add a role emoji to this chat";
for (const prompt of [natural, "$badge"]) {
  assert.deepEqual(simulate(prompt, [chat], false).writes, []);
  assert.deepEqual(simulate(prompt, [chat, {...chat,id:2}]).writes, ["💡 Lighting"]);
}
for (const cmd of ["$badge auto", "Badge Auto", "$badge name Windmill"]) {
  const title = "✓ 💡 Lighting · Windmill";
  assert.deepEqual(simulate(cmd,[{...chat,title:"✓Lighting"}]).writes,[title]);
  assert.deepEqual(simulate(cmd,[{...chat,title}]).writes,[]);
}
assert.deepEqual(simulate("$badge auto", [{...chat, detail:"Harbor"}]).writes, ["💡 Lighting · Harbor"]);
for (const change of [{emoji:null},{private:true},{changed:true},{archivedSinceRead:true},{optOut:true},{title:"👩🏽‍💻 Lighting"},{title:"New chat"}])
  assert.deepEqual(simulate("$badge",[{...chat,...change}]).writes,[]);
assert.deepEqual(simulate("$badge auto",[{...chat,detail:null}]).writes,[]);
assert.deepEqual(simulate("$badge",[{...chat,noTools:true}]).proposals,["💡 Lighting"]);
assert.equal(simulate("$badge",[{...chat,readbackMismatch:true}]).failed,1);
const rows = [chat,chat,{...chat,id:2,pinned:true,title:"New chat",taskTitle:"Adjust lighting"},
  {...chat,id:3,source:"chatgpt"},{...chat,id:4,active:false},{...chat,id:5,emoji:null}];
assert.deepEqual(simulate("$badge preview",rows),{writes:[],proposals:["💡 Lighting","💡 Adjust lighting"],failed:0,skipped:3});
for(const cmd of ["Badge All","$badge all"]) assert.deepEqual(simulate(cmd,rows).writes,["💡 Lighting","💡 Adjust lighting"]);
for(const cmd of ["Explain Badge All","$badge auto name","$badge all name Mill","$badge name"]) assert.deepEqual(simulate(cmd,rows).writes,[]);
console.log("Badge offline examples passed. No agent or live write was used.");
