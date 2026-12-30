import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ReauthThrottle } from './reauth.throttle';

describe('ReauthThrottle', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-29T12:00:00Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('allows one reauthentication every 60 seconds', () => {
    const throttle = TestBed.inject(ReauthThrottle);

    expect(throttle.tryAcquire()).toBe(true);
    expect(throttle.tryAcquire()).toBe(false);
    vi.advanceTimersByTime(59_999);
    expect(throttle.tryAcquire()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(throttle.tryAcquire()).toBe(true);
  });

  it('keeps the mark for a new instance', () => {
    expect(new ReauthThrottle().tryAcquire()).toBe(true);
    expect(new ReauthThrottle().tryAcquire()).toBe(false);
  });

  it('denies when sessionStorage fails', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });

    expect(TestBed.inject(ReauthThrottle).tryAcquire()).toBe(false);
  });
});
