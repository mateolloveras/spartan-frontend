import { Observable } from 'rxjs';
import { Session } from './session.model';

export abstract class SessionProvider {
  /**
   * Sesión actual: null es "sin sesión"; con roles [] es una sesión sin ningún rol.
   * Emite el valor vigente de forma síncrona al suscribirse y vuelve a emitir cuando cambia.
   */
  abstract readonly session$: Observable<Session | null>;
  /** false si el servicio de ingreso no respondió al arrancar. */
  abstract readonly available: boolean;

  /** Sale hacia el servicio de ingreso. returnUrl es la ruta interna a la que se vuelve. */
  abstract login(returnUrl?: string): Promise<void>;
  abstract logout(): Promise<void>;
}
