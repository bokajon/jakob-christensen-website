// The card width of the homepage as page CSS for the skill pages and the four Cases, so they cannot drift away from it
// (Jakob, 2026-12-07: separate pages with the card width of the start page; the right-hand navigation was removed the same day:
// "einfach weg mit der sidebar"). Pages keep their own look. The name of the file stays, other tools import it.

// Page-specific glue: the page's own <main> becomes the centred card, same grid as the homepage (card 57 rem, 817 px at 1280).
export const navCss = ` .slash-command { white-space: nowrap; overflow-wrap: normal; }
 .shell { margin: 0 auto; max-width: 83rem; padding: 0 1rem; }
.layout-nav { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, min(57rem, calc(100% - 26rem))) minmax(0, 1fr); align-items: start; }
.layout-nav > * { min-width: 0; grid-column: 2; }
.layout-nav > main, .layout-nav > footer { max-width: none; margin-left: 0; margin-right: 0; }
.layout-nav > footer { text-align: center; padding-left: 0; padding-right: 0; font-size: 0.875rem; }
.shell { min-height: 100%; box-sizing: border-box; display: flex; flex-direction: column; } .shell > .layout-nav { flex: 1; grid-template-rows: 1fr auto; } /* footer sits at the bottom of the window on short pages (Jakob, 2026-12-12) */
footer a { text-decoration: none; color: inherit; transition: color 0.15s ease; } /* grey like the footer text, never underlined, gold only on hover (Jakob, 2026-12-11) */
footer a:hover, footer a:focus-visible { color: var(--accent); }
.mail-copy, .mail-copy:hover, .mail-copy:focus-visible { text-decoration: none; } .mail-copy { color: inherit; cursor: pointer; transition: color 0.15s ease; } .mail-copy:hover, .mail-copy:focus-visible { color: var(--accent); } /* in the page CSS, not only in mail-copy.js: the name was gold until the script loaded and then faded to grey, which looked like a hover on every page load. Never underlined (Jakob, 2026-12-11) */
:root { --border-strong: #423e3b; --f-names: ui-monospace, "Cascadia Mono", Consolas, monospace; --f-body: system-ui, -apple-system, "Segoe UI", sans-serif; }
@media (max-width: 60rem) { .layout-nav { grid-template-columns: minmax(0, 1fr); } .layout-nav > * { grid-column: 1; } .layout-nav > main, .layout-nav > footer { padding-left: 0; padding-right: 0; } }
@media (max-width: 30rem) { .shell { padding-inline: 0.75rem; } }
html { scroll-behavior: smooth; zoom: 0.9; } /* whole site 10% smaller, text and icons alike (Jakob, 2026-12-11) */
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }`;
