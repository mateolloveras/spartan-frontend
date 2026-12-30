// Verificación punta a punta de la sesión (T-007).
// Requiere Keycloak (8080) con los usuarios de prueba, el backend (5000) y `ng serve` (4200).
// Uso: node scripts/e2e-auth.mjs
// Las contraseñas se leen de spartan-backend/.env en ejecución; nunca se imprimen ni se guardan.
// Sin trace, video, HAR, storageState ni capturas de la pantalla de Keycloak.
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const APP = 'http://localhost:4200';
const KEYCLOAK = 'http://localhost:8080';
const WHOAMI = 'http://localhost:5000/api/auth/whoami';
const AUTH_PATH = '/protocol/openid-connect/auth';

const ROLES = {
  client: {
    home: 'Mi Fortress',
    label: 'Cliente',
    section: '/client/workouts',
    foreign: '/admin/users',
  },
  employee: {
    home: 'Mi Día',
    label: 'Empleado',
    section: '/employee/classes',
    foreign: '/admin/users',
  },
  admin: {
    home: 'War Room',
    label: 'Administrador',
    section: '/admin/users',
    foreign: '/client/dashboard',
  },
};

const env = Object.fromEntries(
  (await readFile(new URL('../../spartan-backend/.env', import.meta.url), 'utf8'))
    .split(/\r?\n/)
    .filter((line) => /^\s*[A-Za-z_]\w*=/.test(line))
    .map((line) => {
      const at = line.indexOf('=');
      const value = line.slice(at + 1).trim();
      return [line.slice(0, at).trim(), value.replace(/^(["'])(.*)\1$/, '$2')];
    }),
);

const passwords = {};
for (const role of Object.keys(ROLES)) {
  const key = `KEYCLOAK_SEED_${role.toUpperCase()}_PASSWORD`;
  if (!env[key]) {
    console.error(`falta la clave ${key} en spartan-backend/.env`);
    process.exit(1);
  }
  passwords[role] = env[key];
}

/** Todo lo que se imprime pasa por acá. */
function clean(text) {
  let out = String(text).split('\n')[0];
  for (const secret of Object.values(passwords)) out = out.split(secret).join('***');
  return out
    .replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, '<jwt>')
    .replace(/(https?:\/\/[^\s?#"']+)[?#][^\s"']*/g, '$1');
}

let failures = 0;
async function check(name, assertion) {
  try {
    if ((await assertion()) === false) throw new Error('condición no cumplida');
    console.log(`OK     ${name}`);
  } catch (error) {
    failures++;
    console.log(`FALLA  ${name}: ${clean(error.message)}`);
  }
}

const browser = await chromium.launch();

/** Contexto aislado; junta pageerror, tokens en consola y peticiones a orígenes ajenos. */
async function open() {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  context.setDefaultTimeout(15_000);
  const page = await context.newPage();
  const seen = { pageErrors: [], leaks: 0, foreign: 0 };
  page.on('pageerror', (error) => seen.pageErrors.push(clean(error.message)));
  page.on('console', (message) => {
    if (/eyJ[\w-]+\.[\w-]+\./.test(message.text())) seen.leaks++;
  });
  context.on('request', (request) => {
    if (new URL(request.url()).hostname.endsWith('example.com')) seen.foreign++;
  });
  return { context, page, seen };
}

const at = (page, path) => page.waitForURL((url) => url.href === `${APP}${path}`);
const atLogin = (page) => page.waitForURL((url) => url.pathname === '/auth/login');
const enterButton = (page) => page.getByRole('button', { name: 'Entrar a la Falange' });
const onKeycloak = (url) => url.origin === KEYCLOAK;

async function goToKeycloak(page) {
  await enterButton(page).click();
  await page.waitForURL(onKeycloak);
  await page.locator('#username').waitFor();
}

async function submitCredentials(page, role) {
  await page.locator('#username').fill(`${role}@spartan-gym.test`);
  try {
    await page.locator('#password').fill(passwords[role]);
  } catch {
    // El log de Playwright incluye el valor: no se propaga
    throw new Error('no se pudo completar la contraseña');
  }
  await page.locator('#kc-login').click();
}

async function storageIsSafe(page) {
  return page.evaluate(() => {
    const jwt = /eyJ[\w-]+\.[\w-]+\.[\w-]+/;
    const token = localStorage.getItem('spartan_token');
    let isAccessToken = false;
    if (token) {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      isAccessToken = JSON.parse(atob(payload)).typ === 'Bearer';
    }
    const others = [
      ...Object.entries({ ...localStorage }).filter(([key]) => key !== 'spartan_token'),
      ...Object.entries({ ...sessionStorage }),
    ];
    return isAccessToken && others.every(([, value]) => !jwt.test(value));
  });
}

async function roleFlow(role) {
  const { home, label, section, foreign } = ROLES[role];
  const { context, page, seen } = await open();
  const tag = `[${role}]`;

  await check(`${tag} / termina en el login, sin campos`, async () => {
    await page.goto(`${APP}/`);
    await atLogin(page);
    await enterButton(page).waitFor();
    return (await page.locator('input').count()) === 0;
  });

  await check(`${tag} el botón va a Keycloak con code + PKCE S256`, async () => {
    await goToKeycloak(page);
    const params = new URL(page.url()).searchParams;
    return (
      params.get('response_type') === 'code' &&
      params.get('code_challenge_method') === 'S256' &&
      params.get('client_id') === 'spartan-gym-web'
    );
  });

  const whoami = page.waitForResponse(
    (response) => response.url() === WHOAMI && response.request().method() === 'GET',
  );
  whoami.catch(() => undefined);

  await check(`${tag} llega a su inicio con su menú, URL limpia`, async () => {
    await submitCredentials(page, role);
    await at(page, `/${role}/dashboard`);
    await page.locator('nav li a', { hasText: home }).first().waitFor();
    const first = (await page.locator('nav li a').first().innerText()).trim();
    const shownRole = await page.locator('header').getByText(label).count();
    await page.getByRole('button', { name: 'Salir' }).waitFor();
    return first.toLowerCase().includes(home.toLowerCase()) && shownRole > 0;
  });

  await check(`${tag} whoami: Bearer, 200 y rol`, async () => {
    const response = await whoami;
    const headers = await response.request().allHeaders();
    const body = await response.json();
    return (
      (headers['authorization'] ?? '').startsWith('Bearer ') &&
      response.status() === 200 &&
      body.roles.includes(role)
    );
  });

  await check(`${tag} storage: solo el access token`, () => storageIsSafe(page));

  await check(`${tag} la URL de otro rol vuelve a su inicio`, async () => {
    await page.goto(`${APP}${foreign}`);
    await at(page, `/${role}/dashboard`);
  });

  await check(`${tag} recargar conserva sesión, query y fragmento`, async () => {
    const path = `${section}?x=1#y`;
    await page.goto(`${APP}${path}`);
    await at(page, path);
    await page.getByRole('button', { name: 'Salir' }).waitFor();
    await page.reload();
    await page.getByRole('button', { name: 'Salir' }).waitFor();
    await page.waitForLoadState('networkidle');
    return page.url() === `${APP}${path}` && (await storageIsSafe(page));
  });

  await check(`${tag} Salir borra el token y vuelve al login`, async () => {
    await page.getByRole('button', { name: 'Salir' }).click();
    await atLogin(page);
    await enterButton(page).waitFor();
    return page.evaluate(() => localStorage.getItem('spartan_token') === null);
  });

  await check(`${tag} después de salir Keycloak pide credenciales`, async () => {
    await page.goto(`${APP}/${role}/dashboard`);
    await atLogin(page);
    const returnUrl = new URL(page.url()).searchParams.get('returnUrl');
    await goToKeycloak(page);
    return returnUrl === `/${role}/dashboard`;
  });

  await check(`${tag} sin errores de página ni tokens en consola`, () => {
    if (seen.pageErrors.length) throw new Error(seen.pageErrors[0]);
    return seen.leaks === 0;
  });
  await context.close();
}

async function returnFlow(name, start, expected) {
  const { context, page, seen } = await open();
  await check(`[retorno] ${name}`, async () => {
    await page.goto(`${APP}${start}`);
    await atLogin(page);
    await goToKeycloak(page);
    await submitCredentials(page, 'client');
    await at(page, expected);
    await page.getByRole('button', { name: 'Salir' }).waitFor();
    if (seen.pageErrors.length) throw new Error(seen.pageErrors[0]);
    return seen.foreign === 0;
  });
  // Con sesión activa, /auth/login aplica la misma regla
  if (start.startsWith('/auth/login')) {
    await check(`[retorno] ${name}, ya con sesión`, async () => {
      await page.goto(`${APP}${start}`);
      await at(page, expected);
      return seen.foreign === 0;
    });
  }
  await context.close();
}

async function unavailableFlow(name, pattern, screenshot) {
  const { context, page } = await open();
  await context.route(pattern, (route) => route.abort());
  await check(`[sin Keycloak] ${name}: error y Reintentar en 10 s`, async () => {
    const started = Date.now();
    await page.goto(`${APP}/`);
    await page.getByRole('button', { name: 'Reintentar' }).waitFor({ timeout: 10_000 });
    const elapsed = Date.now() - started;
    await page.getByText('No pudimos conectar con el portal').waitFor();
    if (screenshot) await page.screenshot({ path: screenshot, fullPage: true });
    console.log(`       tiempo hasta el error: ${(elapsed / 1000).toFixed(1)} s`);
    return elapsed <= 10_000 && (await enterButton(page).count()) === 0;
  });
  await context.close();
}

async function unauthorizedFlow() {
  const { context, page, seen } = await open();
  const cors = {
    'access-control-allow-origin': APP,
    'access-control-allow-headers': 'authorization',
  };
  let redirects = 0;

  await check('[401] una sola reautenticación, ninguna más en 60 s', async () => {
    await page.goto(`${APP}/`);
    await atLogin(page);
    await goToKeycloak(page);
    await submitCredentials(page, 'client');
    await at(page, '/client/dashboard');
    await page.waitForLoadState('networkidle');

    let rejected = 0;
    await context.route(WHOAMI, (route) => {
      if (route.request().method() === 'OPTIONS') {
        return route.fulfill({ status: 204, headers: cors });
      }
      rejected++;
      return route.fulfill({ status: 401, headers: cors });
    });
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (
        request.isNavigationRequest() &&
        request.frame() === page.mainFrame() &&
        url.pathname.endsWith(AUTH_PATH) &&
        url.searchParams.get('prompt') !== 'none'
      ) {
        redirects++;
      }
    });

    await page.reload();
    await page.waitForTimeout(6000);
    const first = redirects;
    await page.reload();
    await page.waitForTimeout(4000);
    console.log(`       401 recibidos: ${rejected}, redirecciones: ${redirects}`);
    await at(page, '/client/dashboard');
    if (seen.pageErrors.length) throw new Error(seen.pageErrors[0]);
    return first === 1 && redirects === 1 && rejected >= 3;
  });
  await context.close();
}

try {
  await mkdir(new URL('../.verify/', import.meta.url), { recursive: true });
  for (const role of Object.keys(ROLES)) await roleFlow(role);

  await returnFlow('URL pedida exacta', '/client/workouts?x=1#y', '/client/workouts?x=1#y');
  await returnFlow(
    'returnUrl absoluta rechazada',
    '/auth/login?returnUrl=https://example.com',
    '/client/dashboard',
  );
  await returnFlow(
    'returnUrl //host rechazada',
    '/auth/login?returnUrl=//example.com',
    '/client/dashboard',
  );

  await unavailableFlow('Keycloak caído', `${KEYCLOAK}/**`, '.verify/login-error.png');
  await unavailableFlow('check silencioso colgado', `**${AUTH_PATH}**`);
  await unauthorizedFlow();
} finally {
  await browser.close();
}

console.log(failures ? `${failures} checks fallaron` : 'todos los checks pasaron');
process.exit(failures ? 1 : 0);
