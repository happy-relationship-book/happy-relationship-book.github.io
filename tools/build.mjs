// Builds src/ -> dist/: minifies HTML/CSS/JS, generates sitemap.xml and robots.txt.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { minify as minifyHtml } from 'html-minifier-terser';
import { transform as transformCss } from 'lightningcss';
import { transformSync as transformJs } from 'esbuild';

const SITE = (process.env.SITE_URL ?? 'https://happy-relationship-book.github.io').replace(/\/$/, '');
const DATE = process.env.BUILD_DATE ?? new Date().toISOString().slice(0, 10);
const SRC = '/work/src';
const DIST = '/work/dist';

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
cpSync(SRC, DIST, { recursive: true });

// Search Console verification files live in the repo root and must be served from the site root.
for (const name of readdirSync('/work')) {
  if (/^google[0-9a-f]+\.html$/.test(name)) cpSync(join('/work', name), join(DIST, name));
}

let saved = 0;
for (const file of walk(DIST)) {
  const ext = extname(file);
  const before = readFileSync(file);
  let after = null;
  if (ext === '.html' && !/\/google[0-9a-f]+\.html$/.test(file)) {
    let html = before.toString('utf8');
    // Compact JSON-LD blocks.
    html = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (_, a, json, c) => a + JSON.stringify(JSON.parse(json)) + c);
    after = await minifyHtml(html, {
      collapseWhitespace: true,
      conservativeCollapse: false,
      removeComments: true,
      removeRedundantAttributes: true,
      removeScriptTypeAttributes: true,
      minifyCSS: false,
      minifyJS: false,
      keepClosingSlash: false,
    });
  } else if (ext === '.css') {
    after = transformCss({ filename: file, code: before, minify: true }).code;
  } else if (ext === '.js') {
    after = transformJs(before.toString('utf8'), { minify: true, target: 'es2019' }).code;
  } else if (ext === '.svg') {
    after = before.toString('utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').trim();
  }
  if (after !== null) {
    writeFileSync(file, after);
    saved += before.length - Buffer.byteLength(after);
  }
}

const pages = [['/', '1.0'], ['/privacy.html', '0.3']];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([p, prio]) => `  <url>\n    <loc>${SITE}${p}</loc>\n    <lastmod>${DATE}</lastmod>\n    <priority>${prio}</priority>\n  </url>`).join('\n')}
</urlset>
`;
writeFileSync(join(DIST, 'sitemap.xml'), sitemap);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(DIST, '.nojekyll'), '');

console.log(`dist/ ready for ${SITE} (lastmod ${DATE}), minification saved ${(saved / 1024).toFixed(1)} KiB`);
if (!existsSync(join(DIST, 'index.html'))) throw new Error('dist/index.html is missing');
