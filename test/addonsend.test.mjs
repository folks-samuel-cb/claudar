import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createOutbox } from '../server/outbox.mjs';
import { createAddonPrompt, createAddonSend } from '../server/addonsend.mjs';

const setup = ({ status = 'idle', isCold = false } = {}) => {
  const typed = [];
  const herdr = { prompt: async (pane, text) => { typed.push([pane, text]); } };
  const state = {};
  const outbox = createOutbox({ state, save: () => {}, herdr });
  const rows = () => [{ sessionId: 's1', pane: 'w1:p1', status }];
  const send = createAddonSend({ rows, isBusy: () => false, herdr, outbox, compactIfCold: async () => isCold });
  return { typed, state, outbox, prompt: createAddonPrompt({ rows, send }) };
};

test('an addon prompt is held while the session works', async () => {
  const { typed, outbox, prompt } = setup({ status: 'working' });
  assert.equal((await prompt('w1:p1', 'suite')).held.text, 'suite');
  assert.deepEqual(typed, []);
  assert.equal(outbox.list().s1.length, 1);
});

test('an addon prompt leaves after the messages already held, never before them', async () => {
  const { typed, outbox, prompt } = setup();
  outbox.hold('s1', { text: 'avant', draft: { value: 'avant', attached: [] } });
  assert.deepEqual(await prompt('w1:p1', 'après'), { held: null });
  assert.deepEqual(typed, [['w1:p1', 'avant\n\naprès']]);
});

test('a cold session compacts before an addon prompt', async () => {
  const { typed, prompt } = setup({ isCold: true });
  assert.equal((await prompt('w1:p1', 'suite')).reason, 'cold_cache');
  assert.deepEqual(typed, []);
});

test('an addon prompt typed at rest is awaited in the transcript, and an unknown pane is refused', async () => {
  const { typed, state, prompt } = setup();
  await prompt('w1:p1', 'suite');
  assert.deepEqual(typed, [['w1:p1', 'suite']]);
  assert.deepEqual(state.unseen.s1.map((x) => x.text), ['suite']);
  await assert.rejects(prompt('w9:p9', 'suite'), /not_live/);
});
