// Mobile audit: loads every page in a same-origin iframe of the given width and measures.
// Usage: load this file into a page of the preview server (script tag), then await window.__mobileAudit(["/", "/skills/"], 375, 812). Reports per page: sideways scroll in px, elements past the edge, tap targets under 24 px, text under 11.5 px.
window.__mobileAudit = async function (pages, width = 375, height = 812) {
  const results = [];
  for (const url of pages) {
    const f = document.createElement('iframe');
    f.style.cssText = `position:fixed;left:0;top:0;width:${width}px;height:${height}px;border:0;z-index:99999;background:#fff`;
    document.body.appendChild(f);
    await new Promise(r => { f.onload = r; f.src = url; });
    await new Promise(r => setTimeout(r, 900));
    const w = f.contentWindow, d = f.contentDocument;
    const vw = d.documentElement.clientWidth;
    const z = parseFloat(w.getComputedStyle(d.documentElement).zoom) || 1;
    const sel = el => {
      let s = el.tagName.toLowerCase();
      if (el.id) s += '#' + el.id;
      else if (el.className && typeof el.className === 'string') s += '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.');
      return s;
    };
    const visible = el => {
      const cs = w.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const clipped = el => {
      for (let p = el.parentElement; p && p !== d.body; p = p.parentElement) {
        const cs = w.getComputedStyle(p);
        if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) return true;
      }
      return false;
    };
    const over = [];
    for (const el of d.body.querySelectorAll('*')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if ((r.right > vw + 1 || r.left < -1) && !clipped(el) && w.getComputedStyle(el).position !== 'fixed') {
        over.push(`${sel(el)} [${Math.round(r.left)},${Math.round(r.right)}]`);
      }
    }
    const small = [];
    for (const el of d.querySelectorAll('a[href], button, summary, [role=button], input, select, textarea, [onclick]')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      // inline links inside running text are exempt (WCAG 2.5.8 inline exception)
      const inline = w.getComputedStyle(el).display === 'inline' && el.closest('p, li, td');
      if (!inline && (r.width < 24 || r.height < 24)) small.push(`${sel(el)} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 25)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    const tiny = new Set();
    const tw = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) {
      const t = tw.currentNode;
      if (!t.textContent.trim()) continue;
      const el = t.parentElement;
      if (!el || !visible(el)) continue;
      const fs = parseFloat(w.getComputedStyle(el).fontSize) * z;
      if (fs < 11.5) tiny.add(`${sel(el)} ${fs.toFixed(1)}px "${t.textContent.trim().slice(0, 20)}"`);
    }
    results.push({
      url, vw,
      docScroll: d.documentElement.scrollWidth - vw,
      overflow: [...new Set(over)].slice(0, 8), overflowCount: over.length,
      smallTargets: small.slice(0, 10), smallCount: small.length,
      tinyText: [...tiny].slice(0, 6), tinyCount: tiny.size,
    });
    f.remove();
  }
  return results;
};
