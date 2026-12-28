// A command-line client sends its secret only to a server that has proved it holds the same one.
import { createHmac, randomBytes } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const proofOf = (secret, nonce) => createHmac('sha256', secret).update(`ping:${nonce}`).digest('hex');

export const notOwnServer = (port) =>
  `127.0.0.1:${port} does not answer as your Claudar: restart Claudar if it was just updated, or stop whatever else holds the port`;

/** Rejects when nothing answers. */
export async function isOwnServer(port, secret, { timeoutMs = 5000 } = {}) {
  const nonce = randomBytes(16).toString('hex');
  const res = await fetch(`http://127.0.0.1:${port}/api/ping?nonce=${nonce}`, { redirect: 'manual', signal: AbortSignal.timeout(timeoutMs) });
  const answer = await res.json().catch(() => null);
  return res.ok && answer?.proof === proofOf(secret, nonce);
}

// The shell clients: node serverproof.mjs <port> <secret file>, exit 0 for their own server.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [port, secretFile] = process.argv.slice(2);
  try {
    if (!await isOwnServer(port, readFileSync(secretFile, 'utf8').trim(), { timeoutMs: 2000 })) {
      process.stderr.write(`${notOwnServer(port)}\n`);
      process.exitCode = 1;
    }
  } catch {
    process.exitCode = 1;
  }
}
