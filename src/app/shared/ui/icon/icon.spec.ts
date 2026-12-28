import { TestBed } from '@angular/core/testing';
import { SgIcon } from './icon';

describe('SgIcon', () => {
  async function setup(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(SgIcon);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    return { fixture, span: host.querySelector('span') as HTMLSpanElement };
  }

  it('renders the icon name hidden from screen readers', async () => {
    const { span } = await setup({ name: 'shield' });
    expect(span.textContent?.trim()).toBe('shield');
    expect(span.getAttribute('aria-hidden')).toBe('true');
    expect(span.style.fontSize).toBe('24px');
  });

  it('sets FILL only when filled', async () => {
    const { fixture, span } = await setup({ name: 'shield' });
    expect(span.classList).not.toContain('[--icon-fill:1]');

    fixture.componentRef.setInput('filled', true);
    await fixture.whenStable();
    expect(span.classList).toContain('[--icon-fill:1]');
  });

  it('applies the size in px', async () => {
    const { span } = await setup({ name: 'shield', size: 48 });
    expect(span.style.fontSize).toBe('48px');
  });
});
