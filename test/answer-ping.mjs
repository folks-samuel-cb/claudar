import { proofOf } from '../server/serverproof.mjs';

export function hasAnsweredPing(req, res, secret) {
  const { pathname, searchParams } = new URL(req.url, 'http://localhost');
  if (pathname !== '/api/ping') return false;
  res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ proof: proofOf(secret, searchParams.get('nonce')) }));
  return true;
}
