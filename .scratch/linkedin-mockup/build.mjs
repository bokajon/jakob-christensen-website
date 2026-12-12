// Builds linkedin-5-varianten.html: 5 places for a LinkedIn link, each shown on the real homepage and the real Case page sidebar.
// Every crop is the full real page (its own CSS and scripts) in an iframe, with only the variant's markup and CSS added.
// Usage: node .scratch/linkedin-mockup/build.mjs (run from the worktree root)
import { readFileSync, writeFileSync } from 'node:fs';
const home = readFileSync('public/index.html', 'utf8');
const casePath = '/case-files/cache-me-if-you-can/';
const cs = readFileSync('public' + casePath + 'index.html', 'utf8');
const URL_LI = 'https://www.linkedin.com/'; // placeholder until Jakob names his profile address

// Line icon in the stroke of the mail icon: a rounded square with a drawn "in"
const LI = (s = 15) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8.5 10.8v5.7M8.5 7.9v.1M12 16.5v-5.7M12 13.4c0-1.6 1-2.6 2.3-2.6s2.2 1 2.2 2.6v3.1"/></svg>`;
const A = (cls, inner, tipAttr = 'data-tip') => `<a class="${cls}" href="${URL_LI}" target="_blank" rel="noopener" aria-label="LinkedIn profile" ${tipAttr}="LinkedIn">${inner}</a>`;

const BASE_CSS = `
.li-btn { position: relative; display: inline-grid; place-items: center; flex: none; box-sizing: border-box; border: 1px solid var(--border); border-radius: .5rem; color: var(--muted); text-decoration: none; transition: color .15s ease, border-color .15s ease; }
.li-btn:hover, .li-btn:focus-visible { color: var(--accent); border-color: var(--accent); outline: none; }
.li-btn::after { content: attr(data-tip); position: absolute; top: calc(100% + .4rem); left: 50%; transform: translateX(-50%); white-space: nowrap; font-size: .75rem; color: var(--fg); background: var(--bg); border: 1px solid var(--border); border-radius: .4rem; padding: .2rem .5rem; opacity: 0; pointer-events: none; transition: opacity .15s ease; z-index: 5; }
.li-btn:hover::after, .li-btn:focus-visible::after { opacity: 1; }
`;

// Each variant: { t, d, home: html => html, homeCss, homeScroll, cs: html => html, csCss }
const homeTools = '<span class="h2-tools"><span class="contact">';
const csMailOpen = '<div class="cs-mail"><a class="cs-contact"';
const v = [
{ t: '1 Eigener Icon-Knopf zwischen Contact me und Barrierefreiheit',
  d: 'Ein quadratischer Umriss-Knopf mit dem LinkedIn-Zeichen, genauso groß wie der Barrierefreiheits-Knopf, Tooltip "LinkedIn". Pro: Er nutzt nur Formen, die es schon gibt, und sitzt dort, wo man Kontakt sucht. Contra: Drei Knöpfe in einer Reihe, und auf dem Handy sind zwei reine Icons schwerer zu unterscheiden.',
  homeCss: `.h2-tools .li-btn { width: 2.1rem; height: 2.1rem; }`,
  home: h => h.replace(/(<\/span><\/span>)(<button type="button" class="a11y-open")/, `$1${A('li-btn', LI(17))}$2`),
  csCss: `.cs-mail .li-btn { aspect-ratio: 1; height: auto; min-width: 2.1rem; }`,
  cs: h => h.replace(/(<\/div>)(<button type="button" class="a11y-open")/, `$1${A('li-btn', LI(17), 'data-tip')}$2`) },
{ t: '2 Geteilter Kontakt-Knopf',
  d: 'Contact me und LinkedIn hängen als ein Knopf mit Trennlinie zusammen. Pro: Kontakt bleibt ein einziges Element, und LinkedIn liest sich klar als zweiter Weg zu dir. Contra: Ein geteilter Knopf ist ein neues Bauteil auf der Seite, und das rechte Feld ist ein kleineres Ziel.',
  homeCss: `.contact-btn { border-top-right-radius: 0; border-bottom-right-radius: 0; } .li-split { border-left: 0; border-top-left-radius: 0; border-bottom-left-radius: 0; padding: 0 .6rem; }`,
  home: h => h.replace(/(<span class="contact">[\s\S]*?Open mail app<\/a><\/span><\/span>)/, `<span style="display:flex;align-items:stretch">$1${A('li-btn li-split', LI(15))}</span>`),
  csCss: `.cs-mail a.cs-contact { border-top-right-radius: 0; border-bottom-right-radius: 0; } .cs-mail .li-split { border-left: 0; border-top-left-radius: 0; border-bottom-left-radius: 0; padding: 0 .6rem; margin-left: -.45rem; }`,
  cs: h => h.replace(/(<div class="cs-copied"[\s\S]*?<\/div>)(<button type="button" class="a11y-open")/, `${A('li-btn li-split', LI(15))}$1$2`) },
{ t: '3 Beschrifteter Knopf "LinkedIn"',
  d: 'Ein zweiter Umriss-Knopf mit Icon und dem Wort "LinkedIn", wie "Contact me". In der Sidebar steht er als eigene Zeile darunter. Pro: Niemand muss raten, was das Icon ist, und beide Knöpfe sehen gleich aus. Contra: Er braucht am meisten Platz, und in der Sidebar wird der Kopf eine Zeile höher.',
  homeCss: `.li-wide { display: inline-flex; gap: .45rem; padding: .35rem .8rem; font-size: .88rem; line-height: 1.4; } .li-wide::after { display: none; }`,
  home: h => h.replace(/(Open mail app<\/a><\/span><\/span>)/, `$1${A('li-btn li-wide', LI(15) + '<span>LinkedIn</span>')}`),
  csCss: `.cs-side a.li-wide { display: flex; justify-content: center; gap: .45rem; padding: .35rem .6rem; margin-top: .45rem; font-size: .88rem; } .li-wide::after { display: none; }`,
  cs: h => h.replace(/(<div class="cs-mail">[\s\S]*?<button type="button" class="a11y-open"[^>]*><\/button><\/div>)/, `$1${A('li-btn li-wide', LI(15) + '<span>LinkedIn</span>')}`) },
{ t: '4 Beim Namen',
  d: 'Ein kleines LinkedIn-Zeichen ohne Rahmen steht direkt neben dem Namen: auf der Startseite unter dem Untertitel, in der Sidebar rechts neben "Jakob Christensen". Pro: Es gehört sichtbar zu dir als Person und nicht zu den Skills. Contra: Ohne Rahmen wirkt es leiser als Contact me, und neben dem großen Namen sieht es leicht verloren aus.',
  homeCss: `.li-name { display: inline-flex; margin-top: .9rem; color: var(--muted); border: 0; width: 2rem; height: 2rem; } header .li-name::after { top: calc(100% + .2rem); }`,
  home: h => h.replace(/(<p class="subtitle">[\s\S]*?<\/p>)(\s*<\/header>)/, `$1${A('li-btn li-name', LI(20))}$2`),
  csCss: `.cs-who .li-name { border: 0; width: 1.8rem; height: 1.8rem; margin-left: auto; } .cs-who .li-name::after { left: auto; right: 0; transform: none; }`,
  cs: h => h.replace(/(<div class="cs-who">[\s\S]*?<\/a>)(<\/div>)/, `$1${A('li-btn li-name', LI(17))}$2`) },
{ t: '5 Leiser Textlink',
  d: 'Nur das Wort "LinkedIn" als Textlink: auf der Startseite im Footer neben "Imprint &amp; Privacy", in der Sidebar als vierter Link in der Zeile Skills, Cases, Projects. Pro: Der kleinste Eingriff, nichts Neues im Kopf der Seite. Contra: Im Footer findet ihn nur, wer bis ganz unten scrollt, und in der Sidebar steht er zwischen Seiten-Links, obwohl er die Website verlässt.',
  homeScroll: 'bottom',
  homeCss: ``,
  home: h => h.replace(/(&middot; <a class="legal-link")/, `&middot; <a class="legal-link" href="${URL_LI}" target="_blank" rel="noopener">LinkedIn</a> $1`),
  csCss: `.cs-site { gap: .8rem; }`,
  cs: h => h.replace(/(<a href="\/projects\/"[^>]*>Projects<\/a>)(<\/nav>)/, `$1<a href="${URL_LI}" target="_blank" rel="noopener">LinkedIn</a>$2`) },
];

const inject = (html, css, scroll) => html
  .replace(/<head>/, `<head>\n<base href="__BASE__">`)
  .replace(/<\/head>/, `<style>${BASE_CSS}${css}</style>${scroll ? `<script>addEventListener('load',()=>setTimeout(()=>document.querySelector('footer').scrollIntoView({block:'center'}),300))</script>` : ''}</head>`);
const pages = v.map(x => {
  const h = x.home(home), c = x.cs(cs);
  if (h === home) throw new Error('home unchanged: ' + x.t);
  if (c === cs) throw new Error('case unchanged: ' + x.t);
  return { home: inject(h, x.homeCss, x.homeScroll), cs: inject(c, x.csCss) };
});

const out = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>LinkedIn: 5 Stellen</title>
<style>
body { margin: 0; background: #1b1917; color: #e8e2da; font: 16px/1.5 system-ui, "Segoe UI", sans-serif; }
.wrap { max-width: 1320px; margin: 0 auto; padding: 1.5rem 1rem 4rem; }
h1 { font-size: 1.5rem; margin: 0 0 .4rem; }
.lead { color: #a59d94; margin: 0 0 2rem; }
section { margin: 0 0 3rem; }
h2 { font-size: 1.15rem; margin: 0 0 .4rem; color: #e6b450; }
.d { margin: 0 0 .9rem; color: #cfc8bf; }
.lbl { font-size: .8rem; color: #a59d94; margin: .6rem 0 .25rem; }
iframe { display: block; width: 100%; border: 1px solid #3d3936; border-radius: .5rem; background: #1b1917; }
.f-home { height: 330px; } .f-cs { height: 260px; }
</style></head><body><div class="wrap">
<h1>LinkedIn auf der Website: 5 Stellen</h1>
<p class="lead">Jede Variante zeigt die echte Startseite und die echte Case-Seite "Cache Me If You Can" (Sidebar). Das Icon ist ein Linien-Icon im Strich des Mail-Icons, kein blaues Logo. Die Profil-Adresse ist noch ein Platzhalter.</p>
${v.map((x, i) => `<section><h2>${x.t}</h2><p class="d">${x.d}</p><div class="lbl">Startseite${x.homeScroll ? ' (Ende der Seite)' : ''}</div><iframe class="f-home" data-i="${i}" data-k="home" title="Startseite Variante ${i + 1}"></iframe><div class="lbl">Case-Seite, Sidebar</div><iframe class="f-cs" data-i="${i}" data-k="cs" title="Case-Seite Variante ${i + 1}"></iframe></section>`).join('\n')}
</div>
<script>
const P = ${JSON.stringify(pages).replace(/<\/script/gi, '<\\/script')};
const origin = location.port === '8790' ? location.origin : 'http://localhost:8790';
for (const f of document.querySelectorAll('iframe')) {
  const p = P[f.dataset.i][f.dataset.k];
  f.srcdoc = p.replace('__BASE__', origin + (f.dataset.k === 'cs' ? ${JSON.stringify(casePath)} : '/'));
}
</script></body></html>`;
writeFileSync('.scratch/linkedin-mockup/linkedin-5-varianten.html', out);
console.log('ok', (out.length / 1024).toFixed(0) + ' KB');
