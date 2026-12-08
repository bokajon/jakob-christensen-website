// Builds one self-contained HTML overview of all Case File tooltips.
// Usage: node tools/build_terms_overview.mjs --out <file.html> [--old <old-texts.json>]
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const arg = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null }
const outPath = arg('--out')
const oldPath = arg('--old')
if (!outPath) { console.error('usage: node tools/build_terms_overview.mjs --out <file.html> [--old <old.json>]'); process.exit(2) }

const dir = join(root, 'public', 'case-files')
const js = readFileSync(join(dir, 'terms.js'), 'utf8')
const block = js.match(/\/\*TERMS-START\*\/([\s\S]*?)\/\*TERMS-END\*\//)
if (!block) { console.error('terms.js: no TERMS block'); process.exit(1) }
const terms = JSON.parse(block[1])
const old = oldPath && existsSync(oldPath) ? JSON.parse(readFileSync(oldPath, 'utf8')) : {}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")

// where each term is marked
const marks = {}
for (const d of readdirSync(dir, { withFileTypes: true })) {
  if (!d.isDirectory()) continue
  const f = join(dir, d.name, 'index.html')
  if (!existsSync(f)) continue
  const html = readFileSync(f, 'utf8')
  const num = (html.match(/aria-current="page">([^<]*)</) || [])[1] || ''
  const name = (html.match(/class="casename">([^<]*)</) || [])[1] || d.name
  const page = `${num} ${name}`.trim()
  for (const m of html.matchAll(/class="term" data-term="([^"]+)">([^<]*)</g)) {
    ;(marks[m[1]] ||= []).push({ page, words: decode(m[2]) })
  }
}

const render = (text) => {
  let out = '', last = 0
  for (const m of text.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) {
    out += esc(text.slice(last, m.index))
    const shown = m[2] || m[1]
    out += m[1] in terms ? `<a class="tl" href="#t-${esc(m[1])}">${esc(shown)}</a>` : esc(shown)
    last = m.index + m[0].length
  }
  return out + esc(text.slice(last))
}
const count = (text) => text.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, k, w) => w || k).split(/\s+/).filter(Boolean).length

const keys = Object.keys(terms)
const toc = keys.map((k) => `<a href="#t-${esc(k)}">${esc(k)}</a>`).join('')
const cards = keys.map((k) => {
  const where = marks[k]
    ? marks[k].map((x) => `<span class="where"><b>${esc(x.words)}</b> in ${esc(x.page)}</span>`).join('')
    : '<span class="where none">nur in anderen Erklärungen</span>'
  const before = k in old
    ? `<details><summary>Vorher</summary><p class="old">${render(old[k])}</p></details>`
    : ''
  return `<article class="card" id="t-${esc(k)}">
<div class="head"><span class="key">${esc(k)}</span><span class="wc">${count(terms[k])} Wörter</span></div>
<div class="wheres">${where}</div>
<p>${render(terms[k])}</p>
${before}
</article>`
}).join('\n')

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Case File tooltips</title>
<style>
:root { color-scheme: dark; --bg: #101010; --card: #1e1e1e; --text: #ece8e0; --dim: #a8a39a; --ice: #95a457; --gold: #daae46; }
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
main { max-width: 760px; margin: 0 auto; padding: 24px 16px 64px; }
h1 { margin: 0 0 4px; font-size: 1.9rem; line-height: 1.2; }
.meta { margin: 0 0 12px; color: var(--dim); }
.intro { margin: 0 0 20px; }
.toc { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 0 0 28px; padding: 0; }
.toc a { color: var(--ice); text-decoration: none; overflow-wrap: anywhere; }
.toc a:hover { text-decoration: underline; }
.card { background: var(--card); border-radius: 10px; padding: 16px; margin: 0 0 14px; scroll-margin-top: 12px; }
.card:target { outline: 2px solid var(--ice); }
.head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; align-items: baseline; }
.key { color: var(--gold); font-weight: 700; font-family: ui-monospace, Consolas, monospace; overflow-wrap: anywhere; }
.wc { color: var(--dim); font-size: .85rem; }
.wheres { display: flex; flex-wrap: wrap; gap: 2px 14px; margin: 4px 0 8px; font-size: .85rem; color: var(--dim); }
.where b { color: var(--ice); font-weight: 600; }
.where.none { font-style: italic; }
.card p { margin: 0; overflow-wrap: anywhere; }
.tl { color: var(--ice); text-decoration: underline dotted; text-underline-offset: 3px; }
.tl:hover { text-decoration-style: solid; }
details { margin-top: 12px; border-top: 1px solid #333; padding-top: 8px; }
summary { cursor: pointer; color: var(--dim); font-size: .9rem; }
.old { margin-top: 8px !important; color: var(--dim); font-size: .92rem; }
</style>
</head>
<body>
<main>
<h1>Case File tooltips</h1>
<p class="meta">2026-12-06, ${keys.length} Begriffe</p>
<p class="intro">Alle Erklärungen aus public/case-files/terms.js, in der Reihenfolge der Datei. Ein unterstrichenes Wort springt zu seiner eigenen Erklärung.</p>
<nav class="toc" aria-label="Inhalt">${toc}</nav>
${cards}
</main>
<script>
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a.tl');
  if (!a) return;
  var c = document.getElementById(a.getAttribute('href').slice(1));
  if (c) { c.scrollIntoView({ block: 'center' }); history.replaceState(null, '', '#' + c.id); e.preventDefault(); }
});
</script>
</body>
</html>
`
writeFileSync(outPath, page)
console.log(`wrote ${outPath}: ${keys.length} cards`)
