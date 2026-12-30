import { Injectable } from '@angular/core';

const KEY = 'spartan_token';

/**
 * Único lugar que toca spartan_token. Guarda solo el access token y no ofrece lectura:
 * un token guardado no prueba que haya sesión.
 */
@Injectable({ providedIn: 'root' })
export class TokenStorage {
  save(accessToken: string): void {
    try {
      localStorage.setItem(KEY, accessToken);
    } catch {
      // Sin almacenamiento disponible la sesión en memoria sigue funcionando.
    }
  }

  clear(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // Ídem.
    }
  }
}
