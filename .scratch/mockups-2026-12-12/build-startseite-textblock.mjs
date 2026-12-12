// Builds startseite-textblock-5.html: the real homepage (public/index.html) six times as iframes, live plus five ideas
// for the text block at the top of Agent Skills. Each frame is the whole page, clickable, and grows with its content.
// Usage: node .scratch/mockups-2026-12-12/build-startseite-textblock.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const home = readFileSync(new URL('../../public/index.html', here), 'utf8');
// Fonts go in as data: URIs: the preview server sends no CORS header, so a font from localhost:8790 does not load on the TinkerLodge origin.
const fontFiles = [['Plus Jakarta Sans', 'plus-jakarta-sans-latin', { weight: '200 800' }], ['Figtree', 'figtree-latin', { weight: '300 900' }],
  ['Figtree', 'figtree-latin-italic', { weight: '300 900', style: 'italic' }], ['JetBrains Mono', 'jetbrains-mono-latin-500', { weight: '500' }]]
  .map(([family, file, desc]) => ({ family, desc, data: readFileSync(new URL('../../public/fonts/' + file + '.woff2', here)).toString('base64') }));

const variants = [
  { t: 'Live, zum Vergleich', d: 'So steht der Block heute: Einleitung, "New here?", Trennlinie "Skills" und die kursive Installationszeile.', css: '', js: '' },
  { t: 'Installationszeile dorthin, wo man lädt',
    d: 'Oben fällt die Installationszeile weg. Sie steht jetzt in jeder aufgeklappten Crew über den Skills. Klapp eine Crew auf, um sie zu sehen. Kosten: Wer nur die Startseite überfliegt, liest nicht mehr, wie man installiert.',
    css: `.v-install-in { margin: 0.2rem 0 0.6rem; }`,
    js: `const ins = document.querySelector('p.install');
      for (const g of document.querySelectorAll('details.group')) { const ul = g.querySelector('ul.skills'); if (ul) { const c = ins.cloneNode(true); c.classList.add('v-install-in'); ul.before(c); } }
      ins.remove();` },
  { t: 'Trennlinie "Skills" weg',
    d: 'Die beschriftete Linie zwischen "New here?" und der Installationszeile fällt weg, weil der Kasten schon "Agent Skills" heißt. Kosten: Die drei Bereiche Skills, Skill Bundles und Reading sind nicht mehr gleich beschriftet.',
    css: `.start-line { margin-bottom: 1.1rem; }`,
    js: `document.querySelector('.group-divider').remove();` },
  { t: 'Einleitung auf einen Satz',
    d: 'Aus drei Sätzen wird einer. Kosten: Der Text ist neu und müsste von dir freigegeben werden, und "Some run through almost everything I do" geht verloren.',
    css: '',
    js: `document.querySelector('p.desc').textContent = 'Skills from my own workflow, sharpened by every project. Take what fits and make it yours.';` },
  { t: '"New here?" als einzige hervorgehobene Zeile',
    d: 'Die Einleitung wird kleiner und dunkler, "New here?" wird hell. Das Auge hat einen klaren Einstieg. Kosten: Die Einleitung liest sich schwerer, und Hell gegen Grau hattest du heute schon einmal zurückgenommen.',
    css: `.card p.desc { font-size: 0.9rem; color: #7f7a75; } .start-line { color: var(--fg) !important; font-size: 1.05rem; }`,
    js: '' },
  { t: 'Kursiv und Code-Schrift raus',
    d: 'Die Installationszeile bleibt, wo sie ist, aber als schlichter grauer Text ohne Kursiv und ohne Code-Schrift im Zitat. Kosten: Der Befehl "Install this skill." springt weniger ins Auge.',
    css: `.install, .install .install-cmd { font-style: normal !important; } .install .install-cmd { font-family: inherit !important; font-size: inherit !important; }`,
    js: '' },
  { t: 'Kombination aus 1, 2 und 3',
    d: 'Installationszeile in die Crews, Trennlinie weg, Einleitung ein Satz. Aus vier Textstücken werden zwei. Kosten: alle drei oben zusammen.',
    css: `.v-install-in { margin: 0.2rem 0 0.6rem; } .start-line { margin-bottom: 1.1rem; }`,
    js: `const ins = document.querySelector('p.install');
      for (const g of document.querySelectorAll('details.group')) { const ul = g.querySelector('ul.skills'); if (ul) { const c = ins.cloneNode(true); c.classList.add('v-install-in'); ul.before(c); } }
      ins.remove(); document.querySelector('.group-divider').remove();
      document.querySelector('p.desc').textContent = 'Skills from my own workflow, sharpened by every project. Take what fits and make it yours.';` },
];

const docFor = (v) => home
  .replace(/<head>/i, '<head><base href="http://localhost:8790/">')
  .replace(/<\/body>/i, `<style>${v.css}</style><script>(function(){${v.js}})();</script></body>`);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const page = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Startseite: Textblock oben ruhiger, 5 Ideen</title>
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
  iframe { display: block; width: 100%; height: 1600px; border: 0; background: #141414; }
</style>
</head>
<body>
<div class="sheet-h">
  <h1>Startseite: Textblock oben ruhiger, 5 Ideen</h1>
  <p>Jeder Rahmen ist die echte Startseite in voller Länge, nur der Textblock oben im Agent-Skills-Kasten ist verändert. Alles ist klickbar, Crews lassen sich aufklappen.</p>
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
    const fit = () => { f.style.height = Math.ceil(d.documentElement.getBoundingClientRect().height + 4) + 'px'; };
    fit(); new ResizeObserver(fit).observe(d.body); setTimeout(fit, 600); setTimeout(fit, 1500);
  });
  f.srcdoc = docs[f.dataset.i];
}
</script>
</body>
</html>
`;
writeFileSync(new URL('startseite-textblock-5.html', here), page);
console.log('wrote startseite-textblock-5.html', (page.length / 1024).toFixed(0) + ' KB');
