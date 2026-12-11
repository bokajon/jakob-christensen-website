// Starts tools/preview_server.mjs on a test port, requests the main checkout, this worktree, a .scratch file,
// an ignored art file and an unknown host, prints status codes, then stops the server it started.
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { request } from 'node:http';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = 8799;
const srv = spawn(process.execPath, [join(root, 'tools', 'preview_server.mjs'), String(port)], { stdio: 'ignore' });
const get = (host, path) => new Promise((ok) => {
  const r = request({ host: '127.0.0.1', port, path, headers: { host: host + ':' + port } }, (res) => { res.resume(); ok(res.statusCode); });
  r.on('error', () => ok('ERR')); r.end();
});
const wt = basename(root).toLowerCase() + '.localhost';
const art = readdirSync('D:\\Projects\\jakob-christensen-website\\public\\art')[0];
await new Promise((r) => setTimeout(r, 800));
const cases = [['localhost', '/', 200], [wt, '/', 200], [wt, '/.scratch/checks.json', null], [wt, '/art/' + art, null],
  ['nope.localhost', '/', 404], [wt, '/../../Windows/win.ini', 404]];
let bad = 0;
for (const [h, p, want] of cases) {
  const got = await get(h, p);
  const okv = want === null ? got === 200 || got === 404 : got === want;
  if (!okv) bad++;
  console.log(got + ' ' + h + p + (okv ? '' : '  (expected ' + want + ')'));
}
srv.kill();
process.exit(bad ? 1 : 0);
