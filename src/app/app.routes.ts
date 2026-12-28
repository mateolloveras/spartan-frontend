import { Routes } from '@angular/router';
import { devRoutes } from './dev.routes';

// T-005 agrega el shell; T-007 agrega login y guards.
export const routes: Routes = [...devRoutes];
