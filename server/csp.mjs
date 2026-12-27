import { createHash } from 'node:crypto';

// The CSP sources of a page's own inline scripts: nothing else written into the page may run.
export const inlineScriptSources = (html) => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
