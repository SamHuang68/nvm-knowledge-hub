import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const uiPath = path.join(root, 'scripts/nvm-vendor-patent-maps-ui.mjs');
let code = fs.readFileSync(uiPath, 'utf8');

if (!code.includes('macronix-flash-family')) {
  code = code.replace("'sst-superflash-family']", "'sst-superflash-family', 'macronix-flash-family']");
}
if (!code.includes('spinmem-mram-family')) {
  code = code.replace("'everspin-stt-family']", "'everspin-stt-family', 'spinmem-mram-family']");
}
if (!code.includes('adesto-cbram-family')) {
  code = code.replace("'crossbar-reram-family']", "'crossbar-reram-family', 'adesto-cbram-family']");
}

fs.writeFileSync(uiPath, code, 'utf8');
console.log('Successfully updated patentMapTechnologies in scripts/nvm-vendor-patent-maps-ui.mjs');
