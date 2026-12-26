import { readFileSync } from 'node:fs';
import { join } from 'path';
export const publicKey = readFileSync(
  join(process.cwd(), 'keys', 'public.pem'),
  'utf8',
);
