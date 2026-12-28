import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SgInput } from '../input/input';
import { SgField } from './field';

@Component({
  imports: [SgField, SgInput],
  template: `
    <sg-field label="Nombre" [hint]="hint()" [error]="error()"><input sgInput /></sg-field>
    <input sgInput id="suelto" aria-describedby="ayuda" />
  `,
})
class Host {
  readonly hint = signal<string | undefined>(undefined);
  readonly error = signal<string | undefined>(undefined);
}

describe('SgField + SgInput', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const [inside, loose] = Array.from(host.querySelectorAll('input'));
    return { fixture, host, inside, loose };
  }

  it('links the label with the control', async () => {
    const { host, inside } = await setup();
    expect(inside.id).toBeTruthy();
    expect(host.querySelector('label')?.getAttribute('for')).toBe(inside.id);
    expect(inside.hasAttribute('aria-describedby')).toBe(false);
    expect(inside.hasAttribute('aria-invalid')).toBe(false);
  });

  it('describes the control with the hint', async () => {
    const { fixture, host, inside } = await setup();
    fixture.componentInstance.hint.set('Ayuda');
    await fixture.whenStable();

    const description = host.querySelector(`#${inside.getAttribute('aria-describedby')}`);
    expect(description?.textContent?.trim()).toBe('Ayuda');
  });

  it('announces the error and marks the control as invalid', async () => {
    const { fixture, host, inside } = await setup();
    fixture.componentInstance.hint.set('Ayuda');
    fixture.componentInstance.error.set('Obligatorio');
    await fixture.whenStable();

    const alert = host.querySelector('[role="alert"]');
    expect(alert?.textContent?.trim()).toBe('Obligatorio');
    expect(inside.getAttribute('aria-describedby')).toBe(alert?.id);
    expect(inside.getAttribute('aria-invalid')).toBe('true');
    expect(host.textContent).not.toContain('Ayuda');
  });

  it('keeps the static attributes of a control outside a field', async () => {
    const { loose } = await setup();
    expect(loose.id).toBe('suelto');
    expect(loose.getAttribute('aria-describedby')).toBe('ayuda');
  });
});
