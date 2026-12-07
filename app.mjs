import { createApp, start } from './server.mjs';
import { enquiryApi } from './enquiries.mjs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
const dir = dirname(fileURLToPath(import.meta.url));
export function app(dataDir = resolve(dir, '.data')) {
  return createApp({
    api: enquiryApi(dataDir)
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) start(app());
