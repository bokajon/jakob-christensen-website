// One preview server for the main checkout and every worktree, on one fixed port.
// Why: every session started its own python http.server on a new port and never stopped it. On 2026-12-11
// 194 python processes held 26 GB of memory, the machine ran out of memory and launch.json had 64 entries.
//
// Usage: node tools/preview_server.mjs [port]   (default 8790; launch.json entry "preview")
//   http://localhost:8790/              -> main checkout
//   http://<worktree>.localhost:8790/   -> worktree folder named <worktree> (D:\Worktrees\<name>,
//                                          .claude\worktrees\<name> or ~/.codex/worktrees/<name>)
// A path is looked up in <checkout>/public, then in the checkout root (for .scratch mockups), then in the
// main checkout's public (for the git-ignored art, little-lights and tinkerlodge folders).
import { createServer } from 'node:http';
import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const port = Number(process.argv[2] || 8790);
const main = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const roots = ['D:\\Worktrees',join(main, '.claude', 'worktrees'),
  join(homedir(), '.codex', 'worktrees')];

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.glb': 'model/gltf-binary', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.zip': 'application/zip', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.pdf': 'application/pdf',
};

function checkoutFor(host) {
  const name = (host || '').split(':')[0].toLowerCase().replace(/\.?localhost$/, '');
  if (!name || name === '127.0.0.1') return main;
  for (const r of roots) {
    if (!existsSync(r)) continue;
    const hit = readdirSync(r).find((d) => d.toLowerCase() === name);
    if (hit) return join(r, hit);
  }
  return null;
}

function fileFor(base, path) {
  const p = statSync(base, { throwIfNoEntry: false });
  if (!p) return null;
  let f = normalize(join(base, path));
  if (!f.startsWith(normalize(base + sep)) && f !== normalize(base)) return null;
  const s = statSync(f, { throwIfNoEntry: false });
  if (s?.isDirectory()) f = join(f, 'index.html');
  return statSync(f, { throwIfNoEntry: false })?.isFile() ? f : null;
}

createServer((req, res) => {
  const checkout = checkoutFor(req.headers.host);
  if (!checkout) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    return res.end('No worktree named after this host. Use http://<worktree-folder-name>.localhost:' + port + '/');
  }
  let path;
  try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { path = '/'; }
  const file = fileFor(join(checkout, 'public'), path) || fileFor(checkout, path) || fileFor(join(main, 'public'), path);
  if (!file) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    return res.end('Not found: ' + path);
  }
  res.writeHead(200, { 'content-type': types[extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log('Preview server on http://localhost:' + port + '/ (worktrees: http://<name>.localhost:' + port + '/)'));
