import { holdsPrompt, opensPanel } from './outbox.mjs';

// What `claudar.send` does for an addon: the message is typed now, or waits in the outbox.
export function createAddonSend({ rows, isBusy, herdr, outbox, compactIfCold = async () => false, skillsOf = () => [] }) {
  return async (sessionId, text) => {
    const row = rows().find((r) => r.sessionId === sessionId);
    if (!row?.pane) return { error: 'not_live' };
    const draft = { value: text, attached: [] };
    const hold = () => outbox.hold(sessionId, { text, draft });
    const held = () => outbox.list()[sessionId] ?? [];
    const isPanelNow = opensPanel(text, skillsOf(sessionId)) && row.status !== 'blocked' && !isBusy(sessionId);
    if (!isPanelNow) {
      if (holdsPrompt(row.status) || isBusy(sessionId)) return { held: hold() };
      // Messages still held go first.
      if (held().some((item) => !item.error)) {
        const item = hold();
        await outbox.flush(rows());
        return { held: held().includes(item) ? item : null };
      }
      if (await compactIfCold(row).catch(() => false)) return { held: hold(), reason: 'cold_cache' };
    }
    try {
      await outbox.deliver(sessionId, [{ text, draft }], () => herdr.prompt(row.pane, text));
    } catch (err) {
      if (err?.code !== 'terminal_draft') throw err;
      return { held: hold(), reason: 'terminal_draft' };
    }
    return { held: null };
  };
}

// `claudar.prompt` names a pane, and goes the same way as `claudar.send`.
export const createAddonPrompt = ({ rows, send }) => async (pane, text) => {
  const row = rows().find((r) => r.pane === pane);
  const sent = row ? await send(row.sessionId, text) : { error: 'not_live' };
  // Thrown, so a caller that ignores the answer does not record a prompt that went nowhere.
  if (sent.error) throw new Error(sent.error);
  return sent;
};
