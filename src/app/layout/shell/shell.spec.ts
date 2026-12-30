import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import es from '../../../../public/i18n/es.json';
import { UserRole } from '../../core/auth/session.model';
import {
  StubSessionProvider,
  provideStubSession,
} from '../../shared/testing/stub-session.provider';
import { Shell } from './shell';

describe('Shell', () => {
  async function setup(...roles: UserRole[]) {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { es },
          translocoConfig: { availableLangs: ['es'], defaultLang: 'es' },
          preloadLangs: true,
        }),
      ],
      providers: [provideRouter([]), provideStubSession({ name: 'Leónidas I', roles })],
    });
    const stub = TestBed.inject(StubSessionProvider);
    const fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const texts = (selector: string) =>
      [...root.querySelectorAll(selector)].map((el) => el.textContent?.trim());

    return {
      stub,
      fixture,
      root,
      labels: () => texts('nav li a > span'),
      icons: () => texts('nav li a sg-icon'),
      action: () => root.querySelector('nav a[sgButton] > span')?.textContent?.trim(),
      roleLabel: () => root.querySelector('header div > span')?.textContent?.trim(),
    };
  }

  it('shows the client menu, the name, the role and the highlighted action', async () => {
    const shell = await setup('client');

    expect(shell.labels()).toEqual(['Mi Fortress', 'Horarios', 'Mis Rutinas', 'Mi Membresía']);
    expect(shell.icons()).toEqual(['shield', 'calendar_month', 'fitness_center', 'description']);
    expect(shell.action()).toBe('Registrar entrenamiento');
    expect(shell.roleLabel()).toBe('Cliente');
    expect(shell.root.querySelector('aside')?.textContent).toContain('STRATEGOS');
    expect(shell.root.querySelector('aside')?.textContent).toContain('Leónidas I');
    expect(shell.root.querySelector('header')?.textContent).toContain('MOLON LABE');
  });

  it('shows the employee menu without the action', async () => {
    const shell = await setup('employee');

    expect(shell.labels()).toEqual(['Mi Día', 'Mis Clases', 'Rutinas', 'Mis Clientes']);
    expect(shell.icons()).toEqual(['shield', 'calendar_month', 'fitness_center', 'groups']);
    expect(shell.action()).toBeUndefined();
    expect(shell.roleLabel()).toBe('Empleado');
  });

  it('shows the admin menu without the action', async () => {
    const shell = await setup('admin');

    expect(shell.labels()).toEqual(['War Room', 'Usuarios', 'Planes', 'Membresías', 'Horarios']);
    expect(shell.icons()).toEqual([
      'shield',
      'admin_panel_settings',
      'payments',
      'description',
      'calendar_month',
    ]);
    expect(shell.action()).toBeUndefined();
    expect(shell.roleLabel()).toBe('Administrador');
  });

  it('updates the menu and the role when the session changes', async () => {
    const shell = await setup('client');

    shell.stub.state.next({ name: 'Gorgo', roles: ['employee'] });
    await shell.fixture.whenStable();

    expect(shell.labels()[0]).toBe('Mi Día');
    expect(shell.roleLabel()).toBe('Empleado');
    expect(shell.action()).toBeUndefined();
    expect(shell.root.querySelector('aside')?.textContent).toContain('Gorgo');
  });

  it('has no links nor role label without roles', async () => {
    const shell = await setup();

    expect(shell.root.querySelectorAll('a')).toHaveLength(0);
    expect(shell.roleLabel()).toBeUndefined();
  });

  it('gives priority to admin with several roles', async () => {
    const shell = await setup('client', 'admin');

    expect(shell.labels()[0]).toBe('War Room');
    expect(shell.roleLabel()).toBe('Administrador');
  });

  it.each<UserRole>(['client', 'employee', 'admin'])('has a logout button for %s', async (role) => {
    const shell = await setup(role);
    const button = shell.root.querySelector<HTMLButtonElement>('aside button')!;

    expect(button.textContent).toContain('Salir');
    button.click();

    expect(shell.stub.logouts).toBe(1);
  });

  it('puts the logout button after the client action', async () => {
    const shell = await setup('client');
    const controls = [...shell.root.querySelectorAll('aside [sgButton]')];

    expect(controls.map((el) => el.tagName)).toEqual(['A', 'BUTTON']);
  });

  it('labels the navigation and has no links in the footer', async () => {
    const shell = await setup('client');

    expect(shell.root.querySelector('nav')?.getAttribute('aria-label')).toBe(
      'Navegación principal',
    );
    expect(shell.root.querySelector('footer')?.textContent).toContain('Victoria o muerte.');
    expect(shell.root.querySelectorAll('footer a')).toHaveLength(0);
  });
});
