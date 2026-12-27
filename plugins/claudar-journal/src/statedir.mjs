// Claudar's server/statedir.mjs, again: an installed plugin is copied alone.
import { homedir } from 'node:os';
import { join } from 'node:path';

export const stateDir = () =>
  process.env.CLAUDAR_STATE_DIR || join(process.env.XDG_STATE_HOME || join(homedir(), '.local', 'state'), 'claudar');
