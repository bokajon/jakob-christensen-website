// One-off: Case Files list gets Start here (03), believed vs measured (02, lower down), where the skills run + New since (09).
import { readFileSync, writeFileSync } from 'node:fs';
import { applyEdits } from '../mockups-2026-12-11/lib.mjs';
const P = n => import('../mockups-2026-12-11/parts/' + n).then(m => m.default);
const p3 = await P('p03-start-here.mjs'), p9 = await P('p09-small-things.mjs');
const src = readFileSync('.scratch/mockups-2026-12-11/parts/p02-believed-vs-measured.mjs', 'utf8');
const f = 'public/case-files/index.html';
const raw = readFileSync(f, 'utf8'); const crlf = raw.includes('\r\n');
let h = raw.replace(/\r\n/g, '\n');
// 03: keep the h1, add the block before "The cases"
h = applyEdits(h, [p3.edits[1]], '03');
// 02: table section before "Check your own sessions", css from the part
const rowsSrc = src.slice(src.indexOf('const rows = ['), src.indexOf('const esc'));
const rows = new Function(rowsSrc + '; return rows;')();
rows[4][5] = 'In real sessions the share of my messages that corrected the agent rose from 14.0 % below 110k tokens of context to 18.3 % above 150k tokens, then stayed flat.';
const cssSrc = src.slice(src.indexOf('css: `') + 6, src.lastIndexOf('`,\n};'));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const body = rows.map(([n, slug, name, bel, test, res]) => `        <tr>
          <th scope="row" class="bm-case"><span class="bm-n">Case #${n}</span><span class="bm-name">${esc(name)}</span></th>
          <td data-label="Belief">${esc(bel)}</td>
          <td data-label="Test">${esc(test)}</td>
          <td data-label="Result">${esc(res)}</td>
          <td data-label="Link" class="bm-link"><a href="/case-files/${slug}/">Case #${n}</a></td>
        </tr>`).join('\n');
const table = `<h2>What I believed vs. what I measured</h2>
    <p class="h2sub">Before each case I held a belief about how coding agents behave. Here it stands next to what I measured, one row per case. Each result is quoted in short from its case, where the counting is explained.</p>
    <table class="bm-table">
      <thead>
        <tr><th scope="col">Case</th><th scope="col">Belief</th><th scope="col">Test</th><th scope="col">Result</th><th scope="col">Link</th></tr>
      </thead>
      <tbody>
${body}
      </tbody>
    </table>
    `;
h = applyEdits(h, [{ find: '<h2>Check your own sessions</h2>', before: table }], '02');
// 09: where the skills run (after the table), New since (before the changelog line). No RSS link, no team-note placeholder.
const sm = p9.edits[0].before;
const compat = sm.slice(sm.indexOf('<section class="sm-panel" id="compat">'), sm.indexOf('<section class="sm-panel" id="team-note">'));
let news = sm.slice(sm.indexOf('<section class="sm-panel" id="new-since">'), sm.lastIndexOf('</div>'));
news = news.replace(/<a class="sm-rss"[\s\S]*?<\/a>/, '').replace(/<ul class="sm-new">[\s\S]*?<\/ul>/, `<ul class="sm-new">
<li><time datetime="2026-12-11">2026-12-11</time><span>Case #005 now has a controlled test: the same four tasks with a fresh and with a full context, 72 runs on Sonnet 5.5.</span></li>
<li><time datetime="2026-12-11">2026-12-11</time><span>The Case Files list starts with five common problems, each with the case that measured it, a skill and a rule to paste.</span></li>
<li><time datetime="2026-12-11">2026-12-11</time><span>Every skill page has a fact sheet that says what the skill reads, writes and deletes.</span></li>
<li><time datetime="2026-12-11">2026-12-11</time><span>Case #006 opens with a short finding box, and its chart titles state the result.</span></li>
<li><time datetime="2026-12-11">2026-12-11</time><span>Skill pages got process diagrams, for example for /mission-brief, /morning-paper, /reroll, /workaround, /stamped, /sweep and /sprite-shop.</span></li>
</ul>`).replace('<div class="sm-newhead"><div>', '<div class="sm-newhead"><div>').replace(/The last eight changes you can see/, 'Changes you can see');
h = applyEdits(h, [{ find: '<p class="changelog">', before: `<div class="sm-wrap">\n${compat}\n${news}\n</div>\n    ` }], '09');
h = h.replace('</head>', () => `<style id="mx-start-measured">${p3.css}\n${cssSrc}\n${p9.css}</style>\n</head>`);
h = h.replace('</body>', () => `<script>\n${p3.script}\n</script>\n</body>`);
writeFileSync(f, crlf ? h.replace(/\n/g, '\r\n') : h);
writeFileSync('.scratch/apply/rows.json', JSON.stringify(rows));
