// Captura de la app en desarrollo para la verificación visual.
// Uso: node scripts/screenshot.mjs <ruta> <salida.png> [ancho] [alto] [selectorCSS] [focus=<css>|hover=<css>]
// Variable SCALE (por defecto 1): deviceScaleFactor, para mirar bordes y cortes.
// En Git Bash anteponer MSYS_NO_PATHCONV=1 para que la ruta no se convierta en ruta de Windows.
// Sale con código 1 si hay errores de consola o peticiones fuera del servidor local.
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { chromium } from 'playwright';

const BASE = 'http://localhost:4200';
// La app consulta Keycloak al arrancar y la API si hay sesión
const ALLOWED = [BASE, 'http://localhost:8080', 'http://localhost:5000'];
const [route = '/', out = '.verify/current.png', width = '1440', height = '900', selector, action] =
  process.argv.slice(2);

await mkdir(dirname(out), { recursive: true });

const problems = [];
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: Number(width), height: Number(height) },
    deviceScaleFactor: Number(process.env.SCALE ?? 1),
  });
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`consola: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol !== 'data:' && url.protocol !== 'blob:' && !ALLOWED.includes(url.origin)) {
      problems.push(`petición externa: ${url.href}`);
    }
  });

  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
  if (selector) await page.locator(selector).waitFor();
  await page.evaluate(() => document.fonts.ready);

  if (action) {
    const separator = action.indexOf('=');
    const kind = action.slice(0, separator);
    const target = page.locator(action.slice(separator + 1)).first();
    if (kind === 'focus') await target.focus();
    else if (kind === 'hover') await target.hover();
    else throw new Error(`acción desconocida: ${action}`);
    await page.waitForTimeout(400); // deja terminar las transiciones
  }

  if (selector) await page.locator(selector).screenshot({ path: out });
  else await page.screenshot({ path: out, fullPage: true });

  const fonts = await page.evaluate(() => [
    ...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family)),
  ]);
  console.log(`captura: ${out}`);
  console.log(`fuentes cargadas: ${fonts.join(', ')}`);
} finally {
  await browser.close();
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
