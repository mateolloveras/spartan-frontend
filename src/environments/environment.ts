import { Environment } from './environment.model';

export const environment: Environment = {
  apiUrl: 'http://localhost:5000/api',
  fakeModules: [],
  keycloak: { url: 'http://localhost:8080', realm: 'spartan-gym', clientId: 'spartan-gym-web' },
};
