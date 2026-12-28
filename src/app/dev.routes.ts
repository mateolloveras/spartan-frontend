import { Routes } from '@angular/router';

/** Rutas solo de desarrollo. El build de producción reemplaza este archivo (angular.json). */
export const devRoutes: Routes = [
  {
    path: 'ui-kit',
    loadChildren: () => import('./features/ui-kit/ui-kit.routes').then((m) => m.UI_KIT_ROUTES),
  },
];
