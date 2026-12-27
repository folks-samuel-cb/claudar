// Claudar's mode, colours and language, as the cockpit wrote them. Without the cockpit: dark.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { stateDir } from './statedir.mjs';

export function readAppearance() {
  let raw = {};
  try {
    raw = JSON.parse(readFileSync(join(stateDir(), 'appearance.json'), 'utf8')) ?? {};
  } catch {}
  return {
    variant: raw.variant === 'light' ? 'light' : 'dark',
    language: ['fr', 'en'].includes(raw.language) ? raw.language : null,
    css: typeof raw.css === 'string' && !raw.css.includes('<') ? raw.css : '',
  };
}
