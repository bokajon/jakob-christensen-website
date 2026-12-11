// Mockup builder: takes a LIVE page, applies parts (CSS + exact-string edits), writes a mockup next to this file.
// Why: a mockup made from the live page keeps every link, button, tooltip, glide script and zoom rule, so diff_interactive passes by construction.
// A part is { css: '...', edits: [{ find: 'exact string in live html', after|before|replace: 'html' }], script?: '...' }.
// An edit whose `find` is missing or appears 0 times throws (never silently skipped). `all: true` applies to every occurrence.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
export const here = dirname(fileURLToPath(import.meta.url)).replace(/\\/g, '/');
export const repo = join(here, '..', '..').replace(/\\/g, '/');
export const live = p => readFileSync(join(repo, 'public', p), 'utf8');

export function applyEdits(html, edits, label) {
  for (const e of edits) {
    const re = e.find instanceof RegExp ? e.find : null;
    const count = re ? (html.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g')) || []).length : html.split(e.find).length - 1;
    if (!count) throw new Error(`${label}: find not found: ${String(e.find).slice(0, 80)}`);
    if (count > 1 && !e.all && !re) throw new Error(`${label}: find appears ${count}x (set all:true): ${String(e.find).slice(0, 80)}`);
    const put = (m) => e.replace !== undefined ? e.replace : e.before !== undefined ? e.before + m : m + e.after;
    html = re ? html.replace(re, put) : (e.all ? html.split(e.find).join(put(e.find)) : html.replace(e.find, () => put(e.find)));
  }
  return html;
}

// opts: { id, out, base (path under public/), title, summary, parts: [part], banner?: true }
export function build(opts) {
  let html = live(opts.base);
  const css = [], scripts = [];
  for (const p of opts.parts || []) {
    html = applyEdits(html, p.edits || [], opts.id + '/' + (p.name || 'part'));
    if (p.css) css.push(`/* ${p.name || 'part'} */\n${p.css}`);
    if (p.script) scripts.push(p.script);
  }
  const banner = `<div class="mock-banner" role="note"><b>Mockup ${opts.id}</b> ${opts.title}. Not on the live site. <a href="./index.html">All mockups</a></div>`;
  const bannerCss = `.mock-banner{position:sticky;top:0;z-index:50;background:#1c1a19;border-bottom:1px solid #2e2b29;color:#a29d98;font:.8rem/1.4 system-ui,sans-serif;padding:.4rem 1rem;text-align:center}.mock-banner b{color:#7b8ec6}.mock-banner a{color:#daae46}`;
  html = html.replace('</head>', `<meta name="robots" content="noindex">\n<style>${bannerCss}\n${css.join('\n')}</style>\n</head>`);
  html = html.replace(/<body([^>]*)>/, (m) => m + banner);
  if (scripts.length) html = html.replace('</body>', `<script>\n${scripts.join('\n')}\n</script>\n</body>`);
  writeFileSync(join(here, opts.out), html);
  console.log('wrote', opts.out, (html.length / 1024).toFixed(0) + ' KB');
}
