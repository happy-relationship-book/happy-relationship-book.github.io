// Renders og/template.html to src/assets/og-image.png (1200x630) with headless Chromium.
import puppeteer from 'puppeteer-core';
import { pathToFileURL } from 'node:url';

const browser = await puppeteer.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--no-sandbox', '--allow-file-access-from-files', '--disable-gpu', '--font-render-hinting=none'],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL('/work/og/template.html').href, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: '/work/src/assets/og-image.png', type: 'png', clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log('written src/assets/og-image.png');
} finally {
  await browser.close();
}
