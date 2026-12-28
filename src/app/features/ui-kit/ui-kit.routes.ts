import { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export const UI_KIT_ROUTES: Routes = [
  {
    path: '',
    providers: [provideTranslocoScope('uikit')],
    loadComponent: () => import('./ui-kit.page').then((m) => m.UiKitPage),
  },
];
