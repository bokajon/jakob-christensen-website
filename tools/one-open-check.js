// Paste into javascript_tool on the page (homepage or mockup). Returns failures; [] means "one top-level section open at a time" holds.
// Sections: Toolkits (.kits), every details.group. Clicks each section head and each sidebar jump link, then counts open sections.
(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  const kits = document.querySelector('.kits');
  const groups = [...document.querySelectorAll('details.group')];
  const open = () => [
    ...(kits && !kits.classList.contains('is-collapsed') ? ['toolkits'] : []),
    ...groups.filter(g => g.open && !g.classList.contains('is-closing')).map(g => g.id || g.className),
  ];
  const fails = [];
  const heads = [
    ...(kits ? [['toolkits head', kits.querySelector('.kits-head, #bundles-toggle')]] : []),
    ...groups.map(g => [g.id || g.className, g.querySelector('summary')]),
    ...[...document.querySelectorAll('.gnav a[data-jump]')].map(a => ['nav ' + a.getAttribute('href'), a]),
  ];
  for (const [name, el] of heads) {
    if (!el) continue;
    el.click(); await w(700);
    if (open().length > 1) fails.push(name + ' -> ' + open().join(' + '));
  }
  // Toolkits first, then another section: Toolkits must be shut afterwards.
  if (kits) {
    const kh = kits.querySelector('.kits-head, #bundles-toggle');
    if (kits.classList.contains('is-collapsed')) { kh.click(); await w(500); }
    groups[0].querySelector('summary').click(); await w(700);
    if (!kits.classList.contains('is-collapsed')) fails.push('Toolkits stayed open after a group opened');
  }
  return fails;
})()
