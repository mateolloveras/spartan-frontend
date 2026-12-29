import { inject } from '@angular/core';
import { RedirectFunction, Route, Routes } from '@angular/router';
import { map, take } from 'rxjs';
import { primaryRole } from './core/auth/session.model';
import { SessionProvider } from './core/auth/session.provider';
import { devRoutes } from './dev.routes';
import { homeUrl } from './shared/navigation/home-url';

/** Sección todavía sin construir. Cada ticket reemplaza solo su línea. */
const comingSoon = (path: string, titleKey: string): Route => ({
  path,
  loadComponent: () =>
    import('./features/coming-soon/coming-soon.page').then((m) => m.ComingSoonPage),
  data: { titleKey },
});

const homeRedirect: RedirectFunction = () =>
  inject(SessionProvider).session$.pipe(
    take(1),
    map(({ roles }) => homeUrl(primaryRole(roles)) ?? '/not-found'),
  );

const toDashboard: Route = { path: '', pathMatch: 'full', redirectTo: 'dashboard' };

// T-007 agrega el login y los guards por área.
export const routes: Routes = [
  ...devRoutes,
  {
    path: '',
    loadComponent: () => import('./layout/shell/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: homeRedirect },
      {
        path: 'admin',
        children: [
          toDashboard,
          comingSoon('dashboard', 'nav.admin.dashboard'),
          comingSoon('users', 'nav.admin.users'),
          comingSoon('plans', 'nav.admin.plans'),
          comingSoon('memberships', 'nav.admin.memberships'),
          comingSoon('schedules', 'nav.admin.schedules'),
        ],
      },
      {
        path: 'employee',
        children: [
          toDashboard,
          comingSoon('dashboard', 'nav.employee.dashboard'),
          comingSoon('classes', 'nav.employee.classes'),
          comingSoon('workouts', 'nav.employee.workouts'),
          comingSoon('clients', 'nav.employee.clients'),
        ],
      },
      {
        path: 'client',
        children: [
          toDashboard,
          comingSoon('dashboard', 'nav.client.dashboard'),
          comingSoon('schedules', 'nav.client.schedules'),
          comingSoon('workouts', 'nav.client.workouts'),
          comingSoon('memberships', 'nav.client.memberships'),
          comingSoon('log-workout', 'nav.client.logWorkout'),
        ],
      },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
];
