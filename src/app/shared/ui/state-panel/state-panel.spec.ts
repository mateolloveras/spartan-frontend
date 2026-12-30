import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import es from '../../../../../public/i18n/es.json';
import { SgStateKind, SgStatePanel } from './state-panel';

@Component({
  imports: [SgStatePanel],
  template: `
    <sg-state-panel [kind]="kind()" title="Título" description="Detalle" [icon]="icon()">
      <button type="button">Reintentar</button>
    </sg-state-panel>
  `,
})
class Host {
  readonly kind = signal<SgStateKind>('loading');
  readonly icon = signal<string | undefined>(undefined);
}

describe('SgStatePanel', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const panel = (fixture.nativeElement as HTMLElement).querySelector('sg-state-panel')!;
    return { fixture, panel };
  }

  it('is a busy status with a spinner while loading', async () => {
    const { panel } = await setup();
    expect(panel.getAttribute('role')).toBe('status');
    expect(panel.getAttribute('aria-busy')).toBe('true');
    expect(panel.querySelector('.animate-spin')).not.toBeNull();
  });

  it('is an alert on error and a status when empty', async () => {
    const { fixture, panel } = await setup();
    fixture.componentInstance.kind.set('error');
    await fixture.whenStable();
    expect(panel.getAttribute('role')).toBe('alert');
    expect(panel.hasAttribute('aria-busy')).toBe(false);
    expect(panel.querySelector('.animate-spin')).toBeNull();

    fixture.componentInstance.kind.set('empty');
    await fixture.whenStable();
    expect(panel.getAttribute('role')).toBe('status');
  });

  it('announces a forbidden error as an alert', async () => {
    const fixture = TestBed.createComponent(SgStatePanel);
    fixture.componentRef.setInput('kind', 'error');
    fixture.componentRef.setInput('title', es.errors.forbidden);
    await fixture.whenStable();
    const panel = fixture.nativeElement as HTMLElement;

    expect(panel.getAttribute('role')).toBe('alert');
    expect(panel.textContent).toContain('No tenés permisos para ver esto.');
  });

  it('renders texts, projected actions and the icon at 48px', async () => {
    const { fixture, panel } = await setup();
    fixture.componentInstance.kind.set('empty');
    fixture.componentInstance.icon.set('event_busy');
    await fixture.whenStable();

    expect(panel.textContent).toContain('Título');
    expect(panel.textContent).toContain('Detalle');
    expect(panel.querySelector('button')?.textContent).toBe('Reintentar');
    const glyph = panel.querySelector<HTMLElement>('sg-icon span')!;
    expect(glyph.textContent?.trim()).toBe('event_busy');
    expect(glyph.style.fontSize).toBe('48px');
  });
});
