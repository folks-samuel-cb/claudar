import { homedir } from 'node:os';
import { join } from 'node:path';

export const defaultStateDir = () =>
  process.env.CLAUDAR_STATE_DIR || join(process.env.XDG_STATE_HOME || join(homedir(), '.local', 'state'), 'claudar');
