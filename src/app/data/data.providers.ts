import { Provider } from '@angular/core';

/**
 * Enlaza los contratos de core/ con sus implementaciones. Integrar un módulo con el backend
 * real = sacar su nombre de `environment.fakeModules`. Un nombre mal escrito se ignora en silencio.
 */
export function provideDataLayer(fakeModules: readonly string[]): Provider[] {
  const useFake = (module: string): boolean => fakeModules.includes(module);
  void useFake; // se usa al registrar cada módulo
  return [
    // Un renglón por módulo, p. ej.:
    // provideRepository(BookingRepository, { http: HttpBookingRepository, fake: InMemoryBookingRepository }, useFake('booking')),
  ];
}
