import './tmp.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createClaudar } from '../server/http.mjs';
import { isOwnServer } from '../server/serverproof.mjs';

const SECRET = 's3cret';
const root = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

const listen = (server) => new Promise((r) => server.listen(0, '127.0.0.1', () => r(server.address().port)));

test('the server proves it holds the secret without being sent it', async (t) => {
  const server = createClaudar({ hub: new EventEmitter(), herdr: {}, state: { secret: SECRET }, saveState: () => {}, pageHtml: () => '', port: 0 });
  const port = await listen(server);
  t.after(() => server.close());
  assert.equal(await isOwnServer(port, SECRET), true);
  assert.equal(await isOwnServer(port, 'another'), false);
});

const ANSWERS = {
  '200 to everything': [200, '{"status":"ok","value":"x","proof":"0"}'],
  'the access code page': [401, '<!doctype html>'],
};

const CLIENTS = [
  ['bin/claudar-backlog', ['list'], 2],
  ['bin/claudar-gate', ['show'], 2],
  ['bin/claudar-relaunch', [], 2],
  ['bin/claudar-report', ['report.txt'], 2],
  ['bin/claudar-secret', ['ask', 'a token', 'token.env'], 2],
  ['bin/claudar-askpass', ['password:'], 1],
  ['bin/claudar', ['addon', 'on', 'journal'], 2],
];

for (const [name, [status, body]] of Object.entries(ANSWERS)) {
  test(`no client sends the secret to a server answering ${name}`, async (t) => {
    const home = mkdtempSync(join(tmpdir(), 'claudar-proof-'));
    mkdirSync(join(home, 'claudar'));
    writeFileSync(join(home, 'claudar', 'secret'), SECRET);
    writeFileSync(join(home, 'report.txt'), 'done');
    const seen = [];
    const server = createServer((req, res) => {
      seen.push(req);
      res.writeHead(status).end(body);
    });
    const port = await listen(server);
    t.after(() => { server.closeAllConnections(); server.close(); });
    // No display: a client that falls back must not open a real zenity dialog.
    const env = { ...process.env, HOME: home, XDG_STATE_HOME: home, CLAUDAR_STATE_DIR: '', CLAUDAR_PORT: String(port), CLAUDE_CODE_SESSION_ID: 'abc', DISPLAY: '', WAYLAND_DISPLAY: '' };
    for (const [client, args, code] of CLIENTS) {
      seen.length = 0;
      const answer = await new Promise((resolve) => execFile(root(client), args, { env, cwd: home }, (err) => resolve(err?.code ?? 0)));
      assert.equal(answer, code, client);
      assert.ok(seen.length >= 1, `${client} asked`);
      for (const req of seen) {
        assert.match(req.url, /^\/api\/ping\?nonce=[0-9a-f]{32}$/, client);
        assert.ok(!JSON.stringify(req.headers).includes(SECRET), client);
        assert.equal(req.headers['x-claudar-secret'], undefined, client);
      }
    }
  });
}
