import { devRoutes as productionRoutes } from './dev.routes.prod';
import { devRoutes } from './dev.routes';

describe('devRoutes', () => {
  it('lazy loads the UI kit in development', () => {
    const kit = devRoutes.find((route) => route.path === 'ui-kit');
    expect(kit?.loadChildren).toBeDefined();
  });

  it('is empty in the production stub', () => {
    expect(productionRoutes).toEqual([]);
  });
});
