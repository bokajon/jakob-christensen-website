// Builds startseite-textblock-mehr.html: the real homepage (public/index.html) six times as iframes, live plus five ideas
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
  { t: '"How to install" als kleiner Link mit Tooltip',
    d: 'Die Installationszeile verschwindet, am Ende von "New here?" steht ein leises "How to install". Fährst du darüber oder tippst darauf, zeigt ein Tooltip den ganzen Satz. Kosten: Die Anleitung ist nur noch auf Nachfrage zu sehen, auf dem Handy erst nach einem Tipp.',
    css: `.v-howto { position: relative; margin-left: .5rem; color: var(--muted); cursor: help; font-size: .9rem; } .v-howto:hover, .v-howto:focus { color: var(--accent); outline: none; }
      .v-tip { position: absolute; z-index: 20; right: 0; top: 1.7em; width: min(22rem, 80vw); white-space: normal; text-align: left; padding: .6rem .8rem; background: #262321; border: 1px solid var(--border-strong); border-radius: 8px; color: var(--fg); font-size: .9rem; line-height: 1.45; box-shadow: var(--rest); display: none; }
      .v-howto:hover .v-tip, .v-howto:focus .v-tip { display: block; }`,
    js: `const ins = document.querySelector('p.install'), sl = document.querySelector('.start-line'); const txt = ins.querySelector('.install-text').textContent.trim();
      const h = document.createElement('span'); h.className = 'v-howto'; h.tabIndex = 0; h.textContent = 'How to install'; h.setAttribute('aria-label', txt);
      const tip = document.createElement('span'); tip.className = 'v-tip'; tip.setAttribute('role', 'tooltip'); tip.textContent = txt; h.append(tip); sl.append(h); ins.remove();` },
  { t: 'Einleitung und "New here?" in einem Absatz',
    d: 'Beide Texte bleiben Wort für Wort, aber sie stehen in einem Absatz statt in zwei. Ein Textstück weniger, ohne neuen Text. Kosten: Die Startempfehlung steht nicht mehr für sich und fällt weniger auf.',
    css: '',
    js: `const d = document.querySelector('p.desc'), sl = document.querySelector('.start-line'); d.append(' ', ...sl.childNodes); sl.remove();` },
  { t: 'Installationszeile unter die Crews',
    d: 'Die Zeile rückt kleiner unter die vierte Crew, also ans Ende der Skills, wo man nach dem Lesen zum Laden kommt. Oben bleiben Einleitung und "New here?". Kosten: Wer gleich oben einen Skill laden will, sieht die Anleitung erst weiter unten.',
    css: `.v-install-low { margin: .7rem 0 0; font-size: .88rem; }`,
    js: `const ins = document.querySelector('p.install'); ins.classList.add('v-install-low'); document.getElementById('g-detectives').after(ins);` },
  { t: 'Einleitung unter den Namen',
    d: 'Die Einleitung wandert aus dem Kasten nach oben unter "Tools, Toys & Tinkering". Der Kasten beginnt direkt mit "New here?". Kosten: Der Kopf wird höher, und die Einleitung spricht von Skills, bevor der Kasten "Agent Skills" sie einführt.',
    css: `.v-intro-top { max-width: 36rem; margin: 1rem auto 0; color: var(--muted); font-size: 1rem; text-align: center; text-wrap: wrap; } .start-line { margin-top: .2rem !important; }`,
    js: `const d = document.querySelector('p.desc'); d.classList.remove('desc'); d.classList.add('v-intro-top'); document.querySelector('header .subtitle').after(d);` },
  { t: 'Installation in den "New here?"-Satz',
    d: 'Startempfehlung und Anleitung werden ein Satz: welche Skills, und wie man einen installiert. Die eigene Installationszeile fällt weg. Kosten: neuer Text, den du freigeben müsstest, und der Hinweis auf Crews und Toolkits als Download fehlt.',
    css: '',
    js: `const sl = document.querySelector('.start-line'), last = sl.lastChild; last.textContent = last.textContent.replace(/\\.\\s*$/, '');
      sl.insertAdjacentHTML('beforeend', ': download one, drag it into your AI\\'s chat and write "Install this skill."'); document.querySelector('p.install').remove();` },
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
<title>Startseite: Textblock oben ruhiger, 5 weitere Ideen (6-10)</title>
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
  <h1>Startseite: Textblock oben ruhiger, 5 weitere Ideen (6-10)</h1>
  <p>Jeder Rahmen ist die echte Startseite in voller Länge, nur der Textblock oben im Agent-Skills-Kasten ist verändert. Alles ist klickbar, Crews lassen sich aufklappen.</p>
</div>
${variants.map((v, i) => `<figure><figcaption><h2><span>${i === 0 ? 'Live' : i + 5}</span>${esc(v.t)}</h2><p>${esc(v.d)}</p></figcaption><div class="frame"><iframe title="${esc(v.t)}" data-i="${i}"></iframe></div></figure>`).join('\n')}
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
writeFileSync(new URL('startseite-textblock-mehr.html', here), page);
console.log('wrote startseite-textblock-mehr.html', (page.length / 1024).toFixed(0) + ' KB');
