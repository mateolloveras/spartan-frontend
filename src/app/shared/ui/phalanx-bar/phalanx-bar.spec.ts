import { TestBed } from '@angular/core/testing';
import { SgPhalanxBar } from './phalanx-bar';

describe('SgPhalanxBar', () => {
  async function setup(value: number, segments?: number) {
    const fixture = TestBed.createComponent(SgPhalanxBar);
    fixture.componentRef.setInput('value', value);
    fixture.componentRef.setInput('label', 'Progreso');
    if (segments !== undefined) fixture.componentRef.setInput('segments', segments);
    await fixture.whenStable();
    const bar = (fixture.nativeElement as HTMLElement).querySelector('[role="progressbar"]')!;
    const fills = Array.from(
      bar.querySelectorAll<HTMLElement>('span > span'),
      (s) => s.style.width,
    );
    return { bar, fills };
  }

  it('clamps values below 0', async () => {
    const { bar, fills } = await setup(-10);
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    expect(fills).toEqual(Array(8).fill('0%'));
  });

  it('clamps values above 100', async () => {
    const { bar, fills } = await setup(150);
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
    expect(fills).toEqual(Array(8).fill('100%'));
  });

  it('fills whole segments', async () => {
    const { bar, fills } = await setup(50);
    expect(bar.getAttribute('aria-label')).toBe('Progreso');
    expect(fills).toEqual([...Array(4).fill('100%'), ...Array(4).fill('0%')]);
  });

  it('fills a segment partially', async () => {
    const { fills } = await setup(6.25);
    expect(fills[0]).toBe('50%');
    expect(fills[1]).toBe('0%');
  });

  it('accepts another number of segments', async () => {
    const { fills } = await setup(60, 5);
    expect(fills).toEqual(['100%', '100%', '100%', '0%', '0%']);
  });
});
