import { createRouter, createRootRoute, createRoute } from '@tanstack/react-router';
import { RootComponent } from './routes/__root.js';
import { IndexComponent } from './routes/index.js';

const rootRoute = createRootRoute({ component: RootComponent });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: IndexComponent,
});

const routeTree = rootRoute.addChildren([indexRoute]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
