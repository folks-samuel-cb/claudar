import './tmp.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const MODULES = { 'server/statedir.mjs': 'defaultStateDir', 'plugins/claudar-journal/src/statedir.mjs': 'stateDir' };

test('every client resolves the state folder the same way', () => {
  const home = mkdtempSync(join(tmpdir(), 'claudar-statedir-'));
  const cases = [
    [{}, join(home, '.local', 'state', 'claudar')],
    [{ XDG_STATE_HOME: join(home, 'xdg') }, join(home, 'xdg', 'claudar')],
    [{ XDG_STATE_HOME: join(home, 'xdg'), CLAUDAR_STATE_DIR: join(home, 'own') }, join(home, 'own')],
  ];
  for (const [over, dir] of cases) {
    const env = { ...process.env, HOME: home, XDG_STATE_HOME: '', CLAUDAR_STATE_DIR: '', ...over };
    for (const [path, name] of Object.entries(MODULES)) {
      const script = `import { ${name} } from ${JSON.stringify(root(path))}; process.stdout.write(${name}());`;
      assert.equal(execFileSync(process.execPath, ['--input-type=module', '-e', script], { env, encoding: 'utf8' }), dir, path);
    }
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'access-code'), dir);
    assert.equal(execFileSync(root('bin/claudar'), ['code'], { env, encoding: 'utf8' }), dir);
  }
});
