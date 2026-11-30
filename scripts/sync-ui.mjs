import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'ui-kit');
const TARGETS = [
  path.resolve(ROOT, '../theeye/src/styles/vendor'),
  path.resolve(ROOT, '../dollyzoom/src/vendor'),
];
const FILES = [
  'd4r-tokens.css',
  'd4r-shell.css',
  'd4r-suite.json',
  'd4r-capture.js',
  'd4r-capture.d.ts',
  'd4r-share.js',
  'd4r-share.d.ts',
  'd4r-idle.js',
  'd4r-idle.d.ts',
  'd4r-quality.js',
  'd4r-quality.d.ts',
  'd4r-audio.js',
  'd4r-audio.d.ts',
  'd4r-midi.js',
  'd4r-midi.d.ts',
];
// FAULT layer (MIT, JAS.BLACK; TAPE pass after ntsc-rs, MIT): copied into a fault/ folder next to the kit files. The licences go over unchanged.
const FAULT_FILES = ['fault/fault-engine.js', 'fault/d4r-fault.js', 'fault/d4r-fault.css', 'fault/d4r-fault.d.ts', 'fault/LICENSE-FAULT.txt', 'fault/LICENSE-NTSCRS.txt'];
const CHECK_ONLY = process.argv.includes('--check');

let drifted = false;
for (const file of [...FILES, ...FAULT_FILES]) {
  const raw = await fs.readFile(path.join(SRC, file), 'utf8');
  const sha = createHash('sha1').update(raw).digest('hex').slice(0, 8);
  const note = `GENERATED from dead4rat-v3/ui-kit/${file} (${sha}) - DO NOT EDIT BY HAND`;
  const content = file.endsWith('.css') ? `/* ${note} */\n${raw}`
    : /\.(js|ts)$/.test(file) ? `// ${note}\n${raw}`
    : raw;

  for (const dir of TARGETS) {
    const dest = path.join(dir, file);
    if (CHECK_ONLY) {
      const cur = await fs.readFile(dest, 'utf8').catch(() => '');
      if (cur !== content) {
        console.error(`[DRIFT] ${dest}`);
        drifted = true;
      }
    } else {
      await fs.mkdir(path.dirname(dest), { recursive: true });
      await fs.writeFile(dest, content, 'utf8');
    }
  }
}

if (CHECK_ONLY && drifted) process.exit(1);
console.log(CHECK_ONLY ? 'ui-kit: all targets in sync' : 'ui-kit: synced to theeye and dollyzoom');
