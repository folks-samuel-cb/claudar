import { test } from 'node:test';
import assert from 'node:assert/strict';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { chatmodeStateDir } from '../server/chatmodestate.mjs';
import { useProfile } from '../server/profile.mjs';

test('the chatmode state folder is the env one, else the addon setting, else the default', () => {
  assert.equal(chatmodeStateDir({ CLAUDAR_CHATMODE_STATE: '/env' }, { stateDir: '/set' }), '/env');
  assert.equal(chatmodeStateDir({}, { stateDir: '/set' }), '/set');
  assert.equal(chatmodeStateDir({}, { stateDir: '' }), join(homedir(), '.local', 'state', 'chatmode'));
});

test('the addon setting is read from the profile at each call', () => {
  useProfile({ addons: { chatmode: { stateDir: '/first' } } });
  assert.equal(chatmodeStateDir({}), '/first');
  useProfile({ addons: { chatmode: { stateDir: '/second' } } });
  assert.equal(chatmodeStateDir({}), '/second');
  useProfile(null);
});
