import { homedir } from 'node:os';
import { join } from 'node:path';
import { profile } from './profile.mjs';

// Same precedence as the chatmode addon, which writes what is read here.
export const chatmodeStateDir = (env = process.env, config = profile().addons?.chatmode ?? {}) =>
  env.CLAUDAR_CHATMODE_STATE || config.stateDir || join(homedir(), '.local', 'state', 'chatmode');
