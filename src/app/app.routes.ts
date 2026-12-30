import { Route, Routes } from '@angular/router';
import { devRoutes } from './dev.routes';
import {
  authGuard,
  homeRedirect,
  loginGuard,
  noAccessGuard,
  notFoundGuard,
  roleGuard,
} from './shared/navigation/session.guards';

/** Sección todavía sin construir. Cada ticket reemplaza solo su línea. */
const comingSoon = (path: string, titleKey: string): Route => ({
  path,
  loadComponent: () =>
    import('./features/coming-soon/coming-soon.page').then((m) => m.ComingSoonPage),
  data: { titleKey },
});

const toDashboard: Route = { path: '', pathMatch: 'full', redirectTo: 'dashboard' };

export const routes: Routes = [
  ...devRoutes,
  {
    path: 'auth/login',
    canActivate: [loginGuard],
    loadComponent: () => import('./features/auth/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'auth/no-access',
    canActivate: [noAccessGuard],
    loadComponent: () =>
      import('./features/auth/no-access/no-access.page').then((m) => m.NoAccessPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: homeRedirect },
      {
        path: 'admin',
        canActivate: [roleGuard('admin')],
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
        canActivate: [roleGuard('employee')],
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
        canActivate: [roleGuard('client')],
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
    canActivate: [notFoundGuard],
    loadComponent: () => import('./features/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
];
