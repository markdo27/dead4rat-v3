import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'ui-kit');
const TARGETS = [
  path.resolve(ROOT, '../theeye/src/styles/vendor'),
  path.resolve(ROOT, '../dollyzoom/src/vendor'),
];
const FILES = ['d4r-tokens.css', 'd4r-shell.css', 'd4r-suite.json'];
const CHECK_ONLY = process.argv.includes('--check');

let drifted = false;
for (const file of FILES) {
  const raw = await fs.readFile(path.join(SRC, file), 'utf8');
  const sha = createHash('sha1').update(raw).digest('hex').slice(0, 8);
  const content = file.endsWith('.css')
    ? `/* GENERATED from dead4rat-v3/ui-kit/${file} (${sha}) - DO NOT EDIT BY HAND */\n${raw}`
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
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(dest, content, 'utf8');
    }
  }
}

if (CHECK_ONLY && drifted) process.exit(1);
console.log(CHECK_ONLY ? 'ui-kit: all targets in sync' : 'ui-kit: synced to theeye and dollyzoom');
