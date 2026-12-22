import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import puppeteer from 'puppeteer-core';

// Draws the link preview image and app icons from the HTML in scripts/brand, using the favicon
// as the logo. Only needed when the logo or the preview text changes; the PNGs are committed.
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const BRAND = path.join(ROOT, 'scripts', 'brand');

const CHROME =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const OUTPUTS = [
  { template: 'og.html', file: 'og-image.png', size: [1200, 630], scale: 1 },
  { template: 'icon.html', file: 'icon-512.png', size: [512, 512], scale: 1 },
  { template: 'icon.html', file: 'icon-192.png', size: [512, 512], scale: 192 / 512 },
  { template: 'icon.html', file: 'apple-touch-icon.png', size: [512, 512], scale: 180 / 512 },
  { template: 'icon-maskable.html', file: 'icon-maskable-512.png', size: [512, 512], scale: 1 },
];

const favicon = (await readFile(path.join(PUBLIC, 'favicon.svg'), 'utf8')).trim();
// Icons are cropped to a shape by the phone, so the square version drops the rounded corners.
const faviconSquare = favicon.replace(/rx="7"/, 'rx="0"');

const work = await mkdtemp(path.join(tmpdir(), 'brand-'));
const browser = await puppeteer.launch({ executablePath: CHROME });
try {
  const page = await browser.newPage();
  for (const { template, file, size, scale } of OUTPUTS) {
    const html = (await readFile(path.join(BRAND, template), 'utf8'))
      .replaceAll('{{FAVICON_SQUARE}}', faviconSquare)
      .replaceAll('{{FAVICON}}', favicon);
    const filled = path.join(work, template);
    await writeFile(filled, html);
    await page.setViewport({ width: size[0], height: size[1], deviceScaleFactor: scale });
    await page.goto(`file://${filled}`);
    await page.screenshot({ path: path.join(PUBLIC, file), type: 'png' });
    process.stdout.write(`brand: wrote public/${file}\n`);
  }
} finally {
  await browser.close();
  await rm(work, { recursive: true, force: true });
}
