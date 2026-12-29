import { Observable } from 'rxjs';
import { Session } from './session.model';

export abstract class SessionProvider {
  /**
   * Sesión actual. Debe emitir el valor vigente de forma síncrona al suscribirse
   * (semántica BehaviorSubject) y volver a emitir cuando cambie.
   */
  abstract readonly session$: Observable<Session>;
}
