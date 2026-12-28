import { TestBed } from '@angular/core/testing';
import { SgPagination } from './pagination';

const LABELS = { navigation: 'Paginación', previous: 'Anterior', next: 'Siguiente' };

describe('SgPagination', () => {
  async function setup(page: number, totalCount: number, pageSize = 20) {
    const fixture = TestBed.createComponent(SgPagination);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('pageSize', pageSize);
    fixture.componentRef.setInput('totalCount', totalCount);
    fixture.componentRef.setInput('labels', LABELS);
    const emitted: number[] = [];
    fixture.componentInstance.pageChange.subscribe((value) => emitted.push(value));
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const byLabel = (label: string) =>
      host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
    const pages = () =>
      Array.from(host.querySelectorAll<HTMLButtonElement>('button:not([aria-label])'));
    return {
      fixture,
      host,
      emitted,
      pages,
      previous: () => byLabel('Anterior'),
      next: () => byLabel('Siguiente'),
    };
  }

  it('renders nothing without results', async () => {
    const { host } = await setup(1, 0);
    expect(host.querySelector('nav')).toBeNull();
  });

  it('marks only the current page', async () => {
    const { host, pages } = await setup(2, 100);
    expect(pages().map((b) => b.textContent?.trim())).toEqual(['1', '2', '3', '4', '5']);
    const current = host.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0].textContent?.trim()).toBe('2');
  });

  it('emits the requested page, but not the current one', async () => {
    const { emitted, pages, next, previous } = await setup(2, 100);
    next().click();
    previous().click();
    pages()[4].click();
    pages()[1].click();
    expect(emitted).toEqual([3, 1, 5]);
  });

  it('disables the arrow at each end', async () => {
    const first = await setup(1, 100);
    expect(first.previous().disabled).toBe(true);
    expect(first.next().disabled).toBe(false);

    const last = await setup(5, 100);
    expect(last.previous().disabled).toBe(false);
    expect(last.next().disabled).toBe(true);
  });

  it('keeps a single page with both arrows disabled', async () => {
    const { pages, previous, next } = await setup(1, 8);
    expect(pages()).toHaveLength(1);
    expect(previous().disabled).toBe(true);
    expect(next().disabled).toBe(true);
  });

  it('keeps the button of a page when the window moves, so focus follows it', async () => {
    const { fixture, pages } = await setup(5, 400);
    const six = pages().find((b) => b.textContent?.trim() === '6');

    fixture.componentRef.setInput('page', 6);
    await fixture.whenStable();

    expect(pages().find((b) => b.getAttribute('aria-current') === 'page')).toBe(six);
  });

  it('hides the ellipsis from screen readers', async () => {
    const { host } = await setup(10, 400);
    const ellipses = host.querySelectorAll('li[aria-hidden="true"]');
    expect(ellipses).toHaveLength(2);
  });
});
