// Checks the term tooltips of the Cases: every marked term has an explanation in
// public/case-files/terms.js (Cases and skill pages), a term is marked at most once per page, no explanation is
// unused, a page with marked terms loads the script, and no explanation holds a semicolon.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, 'public', 'case-files')
const js = readFileSync(join(dir, 'terms.js'), 'utf8')
const block = js.match(/\/\*TERMS-START\*\/([\s\S]*?)\/\*TERMS-END\*\//)
const errors = []
let terms = {}
if (!block) errors.push('terms.js: no TERMS-START / TERMS-END block')
else {
  try { terms = JSON.parse(block[1]) } catch (e) { errors.push('terms.js: the term list is not valid JSON (' + e.message + ')') }
}
for (const [k, v] of Object.entries(terms)) {
  if (v.includes(';')) errors.push(`terms.js: "${k}" holds a semicolon`)
  if (!/[.]$/.test(v)) errors.push(`terms.js: "${k}" does not end with a full stop`)
}

// [[key]] or [[key|shown words]] inside an explanation opens a nested tooltip
const nested = new Set()
for (const [k, v] of Object.entries(terms)) {
  const seenHere = {}
  for (const m of v.matchAll(/\[\[([^\]|]*)(?:\|[^\]]*)?\]\]/g)) {
    const t = m[1]
    nested.add(t)
    if (!(t in terms)) errors.push(`terms.js: "${k}" links [[${t}]], which has no entry`)
    if (t === k) errors.push(`terms.js: "${k}" links itself`)
    seenHere[t] = (seenHere[t] || 0) + 1
  }
  for (const [t, n] of Object.entries(seenHere)) if (n > 1) errors.push(`terms.js: "${k}" links [[${t}]] ${n} times, once per explanation is the rule`)
  if (/\[\[|\]\]/.test(v.replace(/\[\[([^\]|]*)(?:\|[^\]]*)?\]\]/g, ''))) errors.push(`terms.js: "${k}" has a broken [[ ]] mark`)
}

const used = new Set()
let pages = 0
// Skill pages (public/skills/<name>/) use the same list since 2026-12-09, their markup lives in tools/skill-pages/<name>.html
const pageDirs = [
  ['homepage', join(root, 'public')],
  ['cases', dir],
  ...readdirSync(dir).map((n) => [n, join(dir, n)]),
  ...readdirSync(join(root, 'public', 'skills')).map((n) => ['skills/' + n, join(root, 'public', 'skills', n)])
]
for (const [name, d] of pageDirs) {
  const p = join(d, 'index.html')
  if (!existsSync(p)) continue
  pages++
  const html = readFileSync(p, 'utf8')
  const seen = {}
  for (const m of html.matchAll(/class="term" data-term="([^"]+)"/g)) seen[m[1]] = (seen[m[1]] || 0) + 1
  for (const k of Object.keys(seen)) {
    used.add(k)
    if (!(k in terms)) errors.push(`${name}: term "${k}" has no explanation in terms.js`)
  }
  // The homepage holds two views in one file (Sherlock: sidebar live, <template> pieces inert; Classic: pieces unwrapped,
  // sidebar removed), so "once per page" counts per view there.
  const views = name === 'homepage'
    ? [['Sherlock view', html.replace(/<template[\s\S]*?<\/template>/g, '')], ['Classic view', html.replace(/<aside[\s\S]*?<\/aside>/g, '')]]
    : [['', html]]
  for (const [view, text] of views) {
    const count = {}
    for (const m of text.matchAll(/class="term" data-term="([^"]+)"/g)) count[m[1]] = (count[m[1]] || 0) + 1
    for (const [k, n] of Object.entries(count)) if (n > 1) errors.push(`${name}${view ? ' (' + view + ')' : ''}: term "${k}" is marked ${n} times, once per page is the rule`)
  }
  const loads = html.includes('<script src="/case-files/terms.js" defer></script>')
  if (Object.keys(seen).length && !loads) errors.push(`${name}: marked terms but terms.js is not loaded`)
}
for (const k of Object.keys(terms)) if (!used.has(k) && !nested.has(k)) errors.push(`terms.js: "${k}" is used on no page and in no other explanation`)

if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
console.log(`case terms OK: ${Object.keys(terms).length} terms, ${pages} pages`)
