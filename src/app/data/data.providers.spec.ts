import { TestBed } from '@angular/core/testing';
import { provideDataLayer } from './data.providers';

describe('provideDataLayer', () => {
  it('returns an array for no modules and for unknown module names', () => {
    expect(Array.isArray(provideDataLayer([]))).toBe(true);
    expect(Array.isArray(provideDataLayer(['inexistente']))).toBe(true);
  });

  it('can be registered in TestBed without throwing', () => {
    expect(() => TestBed.configureTestingModule({ providers: provideDataLayer([]) })).not.toThrow();
  });
});
