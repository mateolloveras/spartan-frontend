// Recorta una región de un PNG (para comparar la referencia de diseño ampliada).
// Uso: node scripts/crop.mjs <entrada.png> <salida.png> <x> <y> <ancho> <alto>
import { mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { chromium } from 'playwright';

const [input, out, ...region] = process.argv.slice(2);
const [x, y, width, height] = region.map(Number);
if (!input || !out || region.length !== 4) {
  console.error('uso: node scripts/crop.mjs <entrada.png> <salida.png> <x> <y> <ancho> <alto>');
  process.exit(1);
}

await mkdir(dirname(out), { recursive: true });
const source = `data:image/png;base64,${(await readFile(input)).toString('base64')}`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(`<body style="margin:0"><img src="${source}"></body>`);
  const size = await page.locator('img').evaluate(async (img) => {
    await img.decode();
    return { width: img.naturalWidth, height: img.naturalHeight };
  });
  await page.setViewportSize(size);
  await page.screenshot({ path: out, clip: { x, y, width, height } });
  console.log(`recorte: ${out} (original ${size.width}x${size.height})`);
} finally {
  await browser.close();
}
