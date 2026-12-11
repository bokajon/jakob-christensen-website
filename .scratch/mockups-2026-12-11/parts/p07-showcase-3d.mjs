// Showcase page for the four 3D and media skills. Only existing images under public/skills/<name>/, original untouched.
const card = (c) => `<article class="sc-card" id="sc-${c.name}">
  <header class="sc-head"><h3><a href="/skills/${c.name}/">/${c.name}</a></h3><p>${c.line}</p></header>
  ${c.pair ? `<div class="sc-pair">${c.pair.map(p => `<figure><img src="${p.src}" width="${p.w}" height="${p.h}" alt="${p.alt}" loading="lazy"><figcaption><b>${p.label}</b></figcaption></figure>`).join('')}</div>`
    : `<figure class="sc-one"><img src="${c.one.src}" width="${c.one.w}" height="${c.one.h}" alt="${c.one.alt}" loading="lazy"><figcaption>${c.one.cap}</figcaption></figure>`}
  <p class="sc-made">${c.made}</p>
  <p class="sc-go"><a class="pj-go" href="/skills/${c.name}/">Open the skill page</a></p>
</article>`;
const cards = [
  { name: 'chop-shop', line: 'Cuts a one-piece 3D model into parts that move.',
    pair: [
      { src: '/skills/chop-shop/parts-sheet.webp', w: 1600, h: 1100, label: 'Before: the cut, one colour per part', alt: 'A small tracked vehicle cut into 13 colour-coded parts, shown exploded.' },
      { src: '/skills/chop-shop/parts-textured.webp', w: 1600, h: 1100, label: 'After: the same parts with their own textures', alt: 'The same exploded vehicle with its original rusty orange and metal textures.' } ],
    made: 'Made in: a tracked vehicle from my own test runs. <span class="sc-ph">Placeholder: project name, the skill page does not name one.</span>' },
  { name: 'sprite-shop', line: 'Turns a 3D model\u2019s motion into pixel sprites.',
    one: { src: '/skills/sprite-shop/mule-3d-vs-sprite_v2.png', w: 760, h: 291, alt: 'A yellow tracked vehicle seen from the side, once as a 3D render (left) and once as a pixel sprite of 13 colours (right), in the same pose.', cap: '<b>Before (left): the 3D render. After (right): the pixel sprite.</b> One image holds both, so it is shown as it is.' },
    made: 'Made in: the same tracked vehicle, cut with /chop-shop first. <span class="sc-ph">Placeholder: project name, the skill page does not name one.</span>' },
  { name: 'kiln', line: 'Builds a batch of game props end to end.',
    pair: [
      { src: '/skills/kiln/set2-sheet.webp', w: 1536, h: 1024, label: 'Before: the sheet of ten painted props', alt: 'Ten painted props on a dark background: barrel, milk can, woodpile, mine cart and more.' },
      { src: '/skills/kiln/set2-game.webp', w: 1320, h: 1070, label: 'After: the ten game parts, thinned and checked', alt: 'The ten thinned game parts pulled apart, each in its own colour.' } ],
    made: 'Made in: a German game project, the first project the skill ran in. <span class="sc-ph">Placeholder: project name, the skill page does not name one.</span>' },
  { name: 'media-review', line: 'Checks generated images, audio, video and 3D models against your brief.',
    one: { src: '/skills/media-review/workflow_r1_v1.png', w: 2172, h: 724, alt: 'Flow diagram of the media-review steps from marking each check to a verdict per asset.', cap: '<b>No before and after for this skill.</b> It checks files and does not change them, so the picture shows the steps instead.' },
    made: 'Made in: the skill is used across my projects. <span class="sc-ph">Placeholder: project name, the skill page does not name one.</span>' },
];
export default {
  name: 'p07-showcase-3d',
  css: `
.sc-intro{color:var(--muted);margin:0 0 1.5rem}
.sc-grid{display:grid;gap:1.5rem;margin:0 0 2.5rem}
.sc-card{border:1px solid var(--border-strong);border-radius:12px;padding:1.1rem 1.2rem;background:rgba(255,255,255,.02)}
.sc-head h3{margin:0;font-size:1.25rem}
.sc-head h3 a{color:var(--accent);text-decoration:none}
.sc-head p{margin:.25rem 0 .9rem;color:var(--muted)}
.sc-pair{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}
.sc-card figure{margin:0}
.sc-card img{display:block;width:100%;height:auto;border-radius:8px;border:1px solid rgba(255,255,255,.12)}
.sc-card figcaption{margin-top:.45rem;font-size:.9em;color:var(--muted)}
.sc-card figcaption b{color:var(--fg);font-weight:600}
.sc-one{max-width:46rem}
.sc-made{margin:.9rem 0 .6rem;font-size:.95em}
.sc-ph{display:inline-block;border:1px dashed var(--learn);color:var(--learn);border-radius:6px;padding:0 .4rem;font-size:.85em}
.sc-go{margin:0}
.sc-all{margin:2.5rem 0 1rem;font-size:1.4rem}
@media (max-width:40rem){.sc-pair{grid-template-columns:1fr}}`,
  edits: [
    { find: '<header class="sn-head"><h1>Skills</h1><p>Tools for coding agents, each one grown out of my own workflow. Take what fits and adjust it to your liking.</p></header>',
      replace: `<header class="sn-head"><h1>Showcase</h1><p>What the 3D and media skills make, shown with real results from my own runs.</p></header>
<div class="sc-grid">${cards.map(card).join('\n')}</div>
<h2 class="sc-all">All skills</h2>` },
  ],
};
