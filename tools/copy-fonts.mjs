// Copies the cyrillic + latin variable woff2 subsets into src/assets/fonts.
import { copyFileSync, mkdirSync } from 'node:fs';

const out = '/work/src/assets/fonts';
mkdirSync(out, { recursive: true });
const files = [
  ['@fontsource-variable/inter', 'inter-cyrillic-wght-normal.woff2'],
  ['@fontsource-variable/inter', 'inter-latin-wght-normal.woff2'],
  ['@fontsource-variable/playfair-display', 'playfair-display-cyrillic-wght-normal.woff2'],
  ['@fontsource-variable/playfair-display', 'playfair-display-latin-wght-normal.woff2'],
];
for (const [pkg, file] of files) {
  copyFileSync(`/opt/tools/node_modules/${pkg}/files/${file}`, `${out}/${file}`);
  console.log('copied', file);
}
