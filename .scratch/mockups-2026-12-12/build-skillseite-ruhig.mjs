// Builds skillseite-ruhig-15.html: the real /cheap-agents skill page 16 times as iframes, live plus 15 ideas
// to make the top of a skill page calmer. Each frame shows the page from the top and scrolls inside.
// Usage: node .scratch/mockups-2026-12-12/build-skillseite-ruhig.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const skill = readFileSync(new URL('../../public/skills/cheap-agents/index.html', here), 'utf8');
// Fonts go in as data: URIs: the preview server sends no CORS header, so a font from localhost:8790 does not load on the TinkerLodge origin.
const fontFiles = [['Plus Jakarta Sans', 'plus-jakarta-sans-latin', { weight: '200 800' }], ['Figtree', 'figtree-latin', { weight: '300 900' }],
  ['Figtree', 'figtree-latin-italic', { weight: '300 900', style: 'italic' }], ['JetBrains Mono', 'jetbrains-mono-latin-500', { weight: '500' }]]
  .filter(([, file]) => existsSync(new URL('../../public/fonts/' + file + '.woff2', here)))
  .map(([family, file, desc]) => ({ family, desc, data: readFileSync(new URL('../../public/fonts/' + file + '.woff2', here)).toString('base64') }));

// Reusable pieces, so the combinations at the end are exactly the single ideas added up.
const P = {
  caseLine: {
    css: `.case { font-family: inherit !important; text-transform: none !important; letter-spacing: 0 !important; font-size: .9rem !important; color: #8a847e !important; margin: -.6rem 0 1.4rem !important; }
      .case p, .case ul, .case li { display: inline; margin: 0 !important; } .case ul { padding: 0; }
      .case li + li::before { content: ", "; color: #8a847e; } .case a { color: #b9b3ad !important; } .case a:hover { color: #f0c873 !important; }`,
    js: `const l = document.querySelector('.case-label'); l.textContent = 'Featured in '; for (const a of document.querySelectorAll('.case a')) a.textContent = a.textContent.replace(/^Case /, '').replace(/:.*/, '');`,
  },
  caseSans: {
    css: `.case { font-family: inherit !important; text-transform: none !important; letter-spacing: 0 !important; font-size: .92rem !important; }
      .case-label { font-size: .65rem; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: #78736e; }
      .case a { color: #b9b3ad !important; } .case a:hover { color: #f0c873 !important; }`,
    js: '',
  },
  caseDown: {
    css: `.v-feat { margin: 2rem 0 0; } .v-feat ul { padding-left: 1.2rem; }`,
    js: `const c = document.querySelector('#featured'); const fs = document.querySelector('.fact-sheet');
      const s = document.createElement('section'); s.className = 'v-feat'; s.innerHTML = '<h2 id="featured-in">Featured in</h2>';
      const ul = c.querySelector('ul'); s.append(ul); c.remove(); fs.after(s);`,
  },
  metaLine: {
    css: `.byline { display: block !important; color: #8a847e !important; font-size: .9rem !important; margin: 0 0 1.4rem !important; }
      .byline span { display: inline !important; } .byline b { display: none; } .byline a { color: #b9b3ad !important; }
      .byline span + span::before { content: " \\00B7  "; white-space: pre; }
      .byline .v-cases a { color: #b9b3ad !important; } .byline .v-cases a:hover, .byline a:hover { color: #f0c873 !important; }
      #featured { display: none; }`,
    js: `const b = document.querySelector('.byline'); const sp = b.querySelectorAll(':scope > span');
      sp[1].lastChild.before('Created '); sp[2].lastChild.before('Updated ');
      const cs = [...document.querySelectorAll('#featured a')];
      const s = document.createElement('span'); s.className = 'v-cases';
      s.append('In '); cs.forEach((a, i) => { const n = a.cloneNode(true); n.textContent = a.textContent.replace(/^Case /, '').replace(/:.*/, ''); n.title = a.textContent; if (i) s.append(', '); s.append(n); });
      b.append(s);`,
  },
  linksGrey: {
    css: `.dl > a:not(.btn) { color: #a29d98 !important; } .dl > a:not(.btn):hover { color: #f0c873 !important; }`,
    js: '',
  },
  leadPlain: {
    css: `main.page-card > p strong { font-weight: 400; } main.page-card > p:has(> strong) { color: var(--fg); }`,
    js: `const ps = [...document.querySelectorAll('main.page-card > p')]; const lead = ps.find((p) => p.querySelector(':scope > strong'));
      const before = lead && lead.previousElementSibling; if (before && before.tagName === 'P') before.style.color = '#a29d98';`,
  },
  termsQuiet: {
    css: `main .term { border-bottom-color: transparent !important; text-decoration-color: transparent !important; background-image: none !important; }
      main .term:hover, main .term:focus-visible { border-bottom-color: #7b8ec6 !important; text-decoration-color: #7b8ec6 !important; }`,
    js: '',
  },
  videoQuiet: {
    css: `.shot video { filter: brightness(.7) saturate(.6); transition: filter .25s ease; } .shot video:hover, .shot video:focus { filter: none; }
      .clip-preview video { filter: blur(clamp(3px,.36vw,5px)) brightness(.7) saturate(.6) !important; } .clip-preview video:hover { filter: blur(clamp(3px,.36vw,5px)) !important; }`,
    js: `document.querySelector('.shot video').removeAttribute('controls');
      const v = document.querySelector('.shot video'); v.addEventListener('mouseenter', () => v.setAttribute('controls', ''));`,
  },
  diagramQuiet: {
    css: `.shot img { filter: brightness(.72) saturate(.7); transition: filter .25s ease; } .shot img:hover { filter: none; }`,
    js: '',
  },
  videoLink: {
    css: `.v-demo { display: inline-flex; gap: .6rem; align-items: center; margin: .4rem 0 1.2rem; color: #b9b3ad; text-decoration: none; cursor: pointer; background: none; border: 0; font: inherit; padding: 0; }
      .v-demo svg { color: #daae46; } .v-demo:hover { color: #f0c873; } .v-hidden { display: none; }`,
    js: `const f = document.querySelector('.shot:has(video)'); const img = document.querySelector('.shot:has(img)');
      f.classList.add('v-hidden'); img.after(f);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'v-demo';
      b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg> Watch the 16 s demo';
      b.onclick = () => { f.classList.remove('v-hidden'); b.remove(); f.querySelector('video').play(); };
      img.after(b);`,
  },
  textFirst: {
    css: '',
    js: `const m = document.querySelector('main.page-card'); const shots = [...m.querySelectorAll(':scope > figure.shot')];
      const h = m.querySelector('#when-the-agent-uses-it'); for (const s of shots) h.before(s);`,
  },
  bodyGrey: {
    css: `main.page-card > p, main.page-card dd { color: #b9b3ad; } main.page-card > p strong { color: #f0eeec; }`,
    js: '',
  },
  airHead: {
    css: `main.page-card .dl { margin: 1.5rem 0 2.2rem !important; padding-bottom: 2rem; border-bottom: 1px solid #2a2725; } main.page-card .shot { margin: 2.2rem 0 !important; }`,
    js: '',
  },
  headTwoCol: {
    css: `.v-head { display: grid; grid-template-columns: 1fr auto; gap: 0 2.5rem; align-items: start; }
      .v-head .byline { margin-bottom: 0 !important; } .v-head .case { margin: 0 !important; text-align: right; }
      .v-head .case-label { display: none; } .v-head .case li { margin: .15rem 0; }`,
    js: `const b = document.querySelector('.byline'); const c = document.querySelector('#featured');
      const w = document.createElement('div'); w.className = 'v-head'; b.before(w); w.append(b, c);`,
  },
};
const join = (...keys) => ({ css: keys.map((k) => P[k].css).join('\n'), js: keys.map((k) => P[k].js).join('\n') });

const variants = [
  { t: 'Live, zum Vergleich', d: 'So steht /cheap-agents heute: Byline, vier goldene Case-Zeilen in Großbuchstaben und Code-Schrift, drei Links, fetter Lead, Video und helles Diagramm direkt untereinander.', css: '', js: '' },
  { t: '"Featured in" als eine graue Zeile', d: 'Die vier goldenen Großbuchstaben-Zeilen werden eine ruhige Zeile "Featured in #001, #002, #006, #008". Der volle Case-Titel steht nur noch auf der Case-Seite. Kosten: Die witzigen Case-Titel sind hier nicht mehr zu lesen.', ...P.caseLine },
  { t: '"Featured in" als normale Schrift', d: 'Die Liste bleibt, aber ohne Code-Schrift, ohne Großbuchstaben und in Grau statt Gold, die Überschrift wie die Byline-Labels. Kosten: Der Kopf bleibt vier Zeilen hoch.', ...P.caseSans },
  { t: '"Featured in" ans Seitenende', d: 'Die Case-Liste wandert unter das Fact sheet, als eigener Abschnitt mit Überschrift. Oben stehen nur Titel, Byline und Download. Kosten: Wer über einen Case kommt, sieht die Verbindung erst ganz unten.', ...P.caseDown },
  { t: 'Byline und Cases in einer Zeile', d: 'Autor, Datum und Cases stehen in einer grauen Zeile ohne die kleinen Großbuchstaben-Labels: "Jakob Christensen · Created 2026-11-24 · Updated 2026-12-11 · In #001, #002, #006, #008". Kosten: Die Labels "Created/Updated" stehen jetzt im Text, das Layout der Byline ändert sich auf allen Skill-Seiten.', ...P.metaLine },
  { t: 'Nur der Download-Knopf golden', d: '"Read SKILL.md" und "GitHub Source" werden grau und erst beim Hover golden. Der Knopf bleibt die eine goldene Aktion. Kosten: Die zwei Links fallen weniger auf.', ...P.linksGrey },
  { t: 'Lead ohne Fett', d: 'Der fette weiße Absatz wird normal, der Absatz davor grau. Hervorgehoben ist nur noch durch Helligkeit. Kosten: Der Kernsatz springt weniger ins Auge. Er ist heute die Regel für jede Seite.', ...P.leadPlain },
  { t: 'Begriffs-Unterstreichung erst beim Hover', d: 'Die gepunkteten Linien unter Agents, subagent, tokens, skill und model sind in Ruhe unsichtbar und erscheinen beim Hover. Kosten: Man entdeckt die Tooltips nicht mehr ohne Zufall.', ...P.termsQuiet },
  { t: 'Video ruhiger', d: 'Das Vorschaubild ist abgedunkelt, die Steuerleiste erscheint erst beim Hover. Der Play-Knopf ist das Einzige, was leuchtet. Kosten: Die Länge 0:16 sieht man erst beim Hover.', ...P.videoQuiet },
  { t: 'Diagramm abgedunkelt', d: 'Das helle Kreide-Diagramm ist um etwa 28 % dunkler und wird beim Hover voll hell. Kosten: Die kleine Schrift im Bild liest sich in Ruhe schlechter.', ...P.diagramQuiet },
  { t: 'Nur ein Bild, Video als Link', d: 'Oben steht nur das Diagramm. Das Video wird ein Link "Watch the 16 s demo", der es aufklappt und startet. Kosten: Das Video wird seltener angeschaut.', ...P.videoLink },
  { t: 'Erst Text, dann Bilder', d: 'Video und Diagramm rutschen unter die drei erklärenden Absätze, direkt vor "When the agent uses it". Der Kopf ist nur Text. Kosten: Wer nur schaut statt liest, muss weiter scrollen.', ...P.textFirst },
  { t: 'Mehr Luft und eine Trennlinie', d: 'Unter Titel, Meta und Download sitzt eine feine Linie, die Bilder bekommen mehr Abstand. Der Kopf ist ein ruhiger Block, der Inhalt beginnt danach. Kosten: Die Seite wird etwa 60 px länger.', ...P.airHead },
  { t: 'Byline links, Cases rechts', d: 'Byline und Case-Liste stehen nebeneinander statt untereinander, die Cases rechts bündig in normaler grauer Schrift. Spart vier Zeilen Höhe. Kosten: Bei 650 px rückt die Liste eng an die Byline, und die Cases stehen rechts, wo das Auge sie zuletzt findet.', ...join('caseSans', 'headTwoCol') },
  { t: 'Kombination ruhiger Kopf (4 + 5 + 6)', d: 'Eine Meta-Zeile, nur der Knopf golden, Lead ohne Fett. Bilder bleiben, wie sie sind. Kosten: alle drei zusammen.', ...join('metaLine', 'linksGrey', 'leadPlain') },
  { t: 'Kombination ganz ruhig (4 + 5 + 7 + 8 + 9)', d: 'Meta-Zeile, Knopf als einzige goldene Stelle, Begriffe erst beim Hover, Video und Diagramm abgedunkelt. Der Lead bleibt fett als einziger Akzent im Text. Kosten: alle fünf zusammen, die Seite wirkt am dunkelsten.', ...join('metaLine', 'linksGrey', 'termsQuiet', 'videoQuiet', 'diagramQuiet') },
];

const docFor = (v) => skill
  .replace(/<head>/i, '<head><base href="http://localhost:8790/">')
  .replace(/<\/body>/i, `<style>${v.css}</style><script>(function(){${v.js}})();</script></body>`);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const page = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Skill-Seite: Kopf ruhiger, 15 Ideen</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #0b0b0b; color: #f0eeec; font-family: "Figtree", system-ui, sans-serif; line-height: 1.55; text-wrap: wrap; }
  .sheet-h, figcaption { max-width: 900px; margin: 0 auto; padding: 0 24px; }
  .sheet-h { padding-top: 40px; }
  h1 { font-family: "Plus Jakarta Sans", sans-serif; font-size: 1.8rem; letter-spacing: -0.02em; margin: 0 0 8px; text-wrap: balance; }
  .sheet-h p, figcaption p { color: #a29d98; margin: 0 0 8px; }
  figure { margin: 48px 0 0; }
  figcaption h2 { font-family: "Plus Jakarta Sans", sans-serif; font-size: 1.3rem; margin: 0 0 6px; text-wrap: balance; }
  figcaption h2 span { color: #daae46; margin-right: 8px; }
  .frame { margin: 14px auto 0; max-width: 1280px; border-top: 1px solid #2e2b29; border-bottom: 1px solid #2e2b29; }
  iframe { display: block; width: 100%; height: 1350px; border: 0; background: #141414; }
</style>
</head>
<body>
<div class="sheet-h">
  <h1>Skill-Seite: Kopf ruhiger, 15 Ideen</h1>
  <p>Jeder Rahmen ist die echte Seite /cheap-agents, oben angezeigt und innen scrollbar. Nur das Genannte ist verändert, alles ist klickbar. 1-13 sind einzelne Ideen, 14 und 15 Kombinationen. Jede Idee gälte für alle Skill-Seiten.</p>
</div>
${variants.map((v, i) => `<figure><figcaption><h2><span>${i === 0 ? 'Live' : i}</span>${esc(v.t)}</h2><p>${esc(v.d)}</p></figcaption><div class="frame"><iframe title="${esc(v.t)}" data-i="${i}"></iframe></div></figure>`).join('\n')}
<script>
const fonts = ${JSON.stringify(fontFiles)};
for (const x of fonts) { const ff = new FontFace(x.family, 'url(data:font/woff2;base64,' + x.data + ')', x.desc); document.fonts.add(ff); ff.load(); }
const docs = ${JSON.stringify(variants.map(docFor)).replace(/<\//g, '<\\/')};
for (const f of document.querySelectorAll('iframe')) {
  f.addEventListener('load', () => {
    const d = f.contentDocument; if (!d) return;
    for (const x of fonts) { const ff = new f.contentWindow.FontFace(x.family, 'url(data:font/woff2;base64,' + x.data + ')', x.desc); d.fonts.add(ff); ff.load(); }
  });
  f.srcdoc = docs[f.dataset.i];
}
</script>
</body>
</html>
`;
writeFileSync(new URL('skillseite-ruhig-15.html', here), page);
console.log('wrote skillseite-ruhig-15.html', (page.length / 1024).toFixed(0) + ' KB', 'variants', variants.length - 1);
