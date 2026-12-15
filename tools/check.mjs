// Runs every check: HTML validity, CSS lint, JS lint, internal links, SEO essentials.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const SRC = '/work/src';
const TITLE = 'Книга «Він має знати якої температури я люблю чай»';
let failed = false;

function run(label, cmd, args) {
  console.log(`\n▶ ${label}`);
  const r = spawnSync(cmd, args, { stdio: 'inherit', cwd: '/work' });
  if (r.status !== 0) { failed = true; console.log(`✖ ${label}`); } else console.log(`✔ ${label}`);
}

function fail(msg) { failed = true; console.log(`  ✖ ${msg}`); }

const htmlFiles = readdirSync(SRC).filter((f) => f.endsWith('.html')).map((f) => join(SRC, f));

run('html-validate', 'html-validate', ['-c', '/opt/tools/htmlvalidate.json', ...htmlFiles]);
run('stylelint', 'stylelint', ['--config', '/opt/tools/stylelintrc.json', '--allow-empty-input', `${SRC}/css/*.css`]);
run('eslint', 'eslint', ['-c', '/opt/tools/eslint.config.mjs', `${SRC}/js`]);

console.log('\n▶ internal links, ids, SEO essentials');
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const name = file.slice(SRC.length + 1);
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|data:|javascript:)/.test(url)) continue;
    if (url.startsWith('#')) {
      if (url.length > 1 && !ids.has(url.slice(1))) fail(`${name}: missing anchor ${url}`);
      continue;
    }
    const path = url.split(/[?#]/)[0];
    const target = path.startsWith('/') ? join(SRC, path) : resolve(dirname(file), path);
    if (!existsSync(target)) fail(`${name}: broken link ${url}`);
  }
  for (const m of html.matchAll(/<a\s[^>]*target="_blank"[^>]*>/g)) {
    if (!/rel="[^"]*noopener/.test(m[0])) fail(`${name}: target=_blank without rel=noopener: ${m[0]}`);
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { fail(`${name}: invalid JSON-LD (${e.message})`); }
  }
  if (name === 'index.html') {
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    if (!h1 || h1[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() !== TITLE) fail('index.html: <h1> must equal the book title exactly');
    for (const needle of ['<title>', 'name="description"', 'rel="canonical"', 'property="og:image"', 'property="og:url"', 'application/ld+json']) {
      if (!html.includes(needle)) fail(`index.html: missing ${needle}`);
    }
    if (/googletagmanager\.com/.test(html)) fail('index.html: GTM must be loaded from app.js only after consent');
    if (/fonts\.(googleapis|gstatic)\.com/.test(html)) fail('index.html: external Google Fonts are not allowed (privacy)');
  }
}
if (!failed) console.log('✔ links & SEO');

process.exit(failed ? 1 : 0);
