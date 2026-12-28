import { pageWindow, totalPagesOf } from './page-window';

describe('totalPagesOf', () => {
  it('rounds up and never goes below 1', () => {
    expect(totalPagesOf(0, 20)).toBe(1);
    expect(totalPagesOf(100, 20)).toBe(5);
    expect(totalPagesOf(101, 20)).toBe(6);
  });
});

describe('pageWindow', () => {
  it('shows every page when they fit', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('adds an ellipsis at the end near the start', () => {
    expect(pageWindow(1, 10)).toEqual([1, 2, 3, 4, 5, 'ellipsis', 10]);
    expect(pageWindow(4, 10)).toEqual([1, 2, 3, 4, 5, 'ellipsis', 10]);
  });

  it('adds both ellipses in the middle', () => {
    expect(pageWindow(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]);
  });

  it('adds an ellipsis at the start near the end', () => {
    expect(pageWindow(7, 10)).toEqual([1, 'ellipsis', 6, 7, 8, 9, 10]);
    expect(pageWindow(10, 10)).toEqual([1, 'ellipsis', 6, 7, 8, 9, 10]);
  });
});
