import { Provider, Type } from '@angular/core';

/** Enlaza un contrato abstracto de core/ con su implementación HTTP o en memoria. */
export function provideRepository<T>(
  token: abstract new (...args: never[]) => T,
  implementations: { readonly http: Type<T>; readonly fake: Type<T> },
  useFake: boolean,
): Provider {
  return { provide: token, useClass: useFake ? implementations.fake : implementations.http };
}
