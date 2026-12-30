const CONTROL_CHARS = /[\u0000-\u001F\u007F]/;
const LOGIN_URL = /^\/auth\/login(?=$|[/?#;])/;

/**
 * Devuelve la URL de retorno solo si es una ruta interna distinta del login; si no, null.
 * Los caracteres de control se rechazan porque el navegador los descarta: "/\t/host" es "//host".
 */
export function safeReturnUrl(url: unknown): string | null {
  if (typeof url !== 'string' || !url.startsWith('/')) return null;
  if (url.startsWith('//') || url.startsWith('/\\')) return null;
  if (CONTROL_CHARS.test(url) || LOGIN_URL.test(url)) return null;
  return url;
}
