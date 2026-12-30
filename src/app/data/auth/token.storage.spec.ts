import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { TokenStorage } from './token.storage';

describe('TokenStorage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('saves, overwrites and clears the token', () => {
    const storage = TestBed.inject(TokenStorage);

    storage.save('first');
    expect(localStorage.getItem('spartan_token')).toBe('first');
    storage.save('second');
    expect(localStorage.getItem('spartan_token')).toBe('second');
    storage.clear();
    expect(localStorage.getItem('spartan_token')).toBeNull();
  });

  it('does not throw when localStorage fails', () => {
    const fail = () => {
      throw new Error('denied');
    };
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(fail);
    const remove = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(fail);
    const storage = TestBed.inject(TokenStorage);

    expect(() => storage.save('token')).not.toThrow();
    expect(() => storage.clear()).not.toThrow();
    expect(set).toHaveBeenCalled();
    expect(remove).toHaveBeenCalled();
  });
});
