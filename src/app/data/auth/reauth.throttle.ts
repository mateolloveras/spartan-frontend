import { Injectable } from '@angular/core';

const KEY = 'spartan_reauth_at';
const WINDOW_MS = 60_000;

/** Antibucle de reautenticación. sessionStorage para que la marca sobreviva a la redirección. */
@Injectable({ providedIn: 'root' })
export class ReauthThrottle {
  tryAcquire(): boolean {
    try {
      const last = Number(sessionStorage.getItem(KEY));
      const now = Date.now();
      if (last && now - last < WINDOW_MS) return false;
      sessionStorage.setItem(KEY, String(now));
      return true;
    } catch {
      return false; // sin marca no se puede garantizar que no haya bucle
    }
  }
}
