import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SgButton, SgButtonVariant } from './button';

@Component({
  imports: [SgButton],
  template: `<button sgButton [variant]="variant()" type="submit" class="extra" disabled>
    x
  </button>`,
})
class Host {
  readonly variant = signal<SgButtonVariant>('primary');
}

describe('SgButton', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    return { fixture, button };
  }

  it('applies the classes of each variant and keeps the consumer ones', async () => {
    const { fixture, button } = await setup();
    expect(button.classList).toContain('forged');
    expect(button.classList).toContain('extra');

    fixture.componentInstance.variant.set('secondary');
    await fixture.whenStable();
    expect(button.classList).toContain('inlay');
    expect(button.classList).not.toContain('forged');

    fixture.componentInstance.variant.set('ghost');
    await fixture.whenStable();
    expect(button.classList).toContain('bg-surface-container-highest');
    expect(button.classList).not.toContain('inlay');
  });

  it('keeps the native disabled and type attributes', async () => {
    const { button } = await setup();
    expect(button.disabled).toBe(true);
    expect(button.type).toBe('submit');
  });
});
