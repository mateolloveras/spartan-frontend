// Convierte una imagen a WebP con el canvas de Chromium (sin dependencias nuevas).
// Uso: node scripts/optimize-image.mjs <entrada.png> <salida.webp> [calidad=0.75]
// Sale con código 1 si el resultado supera 250 KB.
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const LIMIT = 250 * 1024;
const [input, output, quality = '0.75'] = process.argv.slice(2);
if (!input || !output) {
  console.error('uso: node scripts/optimize-image.mjs <entrada.png> <salida.webp> [calidad]');
  process.exit(1);
}

const source = `data:image/png;base64,${(await readFile(input)).toString('base64')}`;
const browser = await chromium.launch();
let encoded;
try {
  const page = await browser.newPage();
  encoded = await page.evaluate(
    async ({ source, quality }) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext('2d').drawImage(image, 0, 0);
      return canvas.toDataURL('image/webp', quality).split(',')[1];
    },
    { source, quality: Number(quality) },
  );
} finally {
  await browser.close();
}

const bytes = Buffer.from(encoded, 'base64');
await writeFile(output, bytes);
console.log(`${output}: ${(bytes.length / 1024).toFixed(1)} KB`);
if (bytes.length > LIMIT) {
  console.error('supera los 250 KB');
  process.exit(1);
}
