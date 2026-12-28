import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SgCard, SgCardCut, SgCardTone } from './card';

@Component({
  imports: [SgCard],
  template: `<sg-card [tone]="tone()" [inlay]="inlay()" [cut]="cut()"><p>contenido</p></sg-card>`,
})
class Host {
  readonly tone = signal<SgCardTone>('slab');
  readonly inlay = signal(false);
  readonly cut = signal<SgCardCut>('none');
}

describe('SgCard', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const card = (fixture.nativeElement as HTMLElement).querySelector('sg-card')!;
    const layers = () => Array.from(card.querySelectorAll('div'));
    return { fixture, card, layers };
  }

  it('applies the tone', async () => {
    const { fixture, layers } = await setup();
    expect(layers()[0].classList).toContain('slab');

    fixture.componentInstance.tone.set('parchment');
    await fixture.whenStable();
    expect(layers()[0].classList).toContain('parchment');
    expect(layers()[0].classList).not.toContain('slab');
  });

  it('swaps the plain border for the gold inlay', async () => {
    const { fixture, layers } = await setup();
    expect(layers()[0].classList).toContain('border-outline-variant');

    fixture.componentInstance.inlay.set(true);
    await fixture.whenStable();
    expect(layers()[0].classList).toContain('inlay');
    expect(layers()[0].classList).not.toContain('border-outline-variant');
  });

  it('uses two layers for the cut and keeps the content', async () => {
    const { fixture, card, layers } = await setup();
    expect(layers()).toHaveLength(1);
    expect(card.innerHTML).not.toContain('cut-tr');

    fixture.componentInstance.cut.set('tr');
    await fixture.whenStable();
    expect(layers()).toHaveLength(2);
    expect(layers().every((layer) => layer.classList.contains('cut-tr'))).toBe(true);
    expect(layers()[0].classList).toContain('p-px');
    expect(card.textContent).toContain('contenido');

    fixture.componentInstance.cut.set('tr-bl');
    await fixture.whenStable();
    expect(layers().every((layer) => layer.classList.contains('cut-tr-bl'))).toBe(true);
    expect(card.textContent).toContain('contenido');
  });
});
