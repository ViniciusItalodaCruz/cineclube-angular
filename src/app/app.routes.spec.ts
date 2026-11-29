import { describe, expect, it } from 'vitest';

import { routes } from './app.routes';
import { LandingPage } from './pages/landing-page/lp.page';

describe('App Routes', () => {
  it('should configure the home route with eager loading', () => {
    const route = routes.find(({ path }) => path === '');

    expect(route).toMatchObject({
      path: '',
      pathMatch: 'full',
      component: LandingPage,
    });

    expect(route?.loadComponent).toBeUndefined();
  });

  it('should lazy load the movie details page', async () => {
    const route = routes.find(({ path }) => path === 'filmes/:id/detalhes');

    const { MovieDetailsPage } = await import('./pages/movie-details/movie-details.page');

    expect(route?.component).toBeUndefined();
    expect(await route?.loadComponent?.()).toBe(MovieDetailsPage);
  });

  it('should lazy load the favorites page', async () => {
    const route = routes.find(({ path }) => path === 'favoritos');

    const { FavoritesPage } = await import('./pages/favorites/favorites.page');

    expect(route?.component).toBeUndefined();
    expect(await route?.loadComponent?.()).toBe(FavoritesPage);
  });

  it('should lazy load the search page', async () => {
    const route = routes.find(({ path }) => path === 'busca');

    const { SearchPage } = await import('./pages/search/search.page');

    expect(route?.component).toBeUndefined();
    expect(await route?.loadComponent?.()).toBe(SearchPage);
  });

  it('should not contain duplicate paths', () => {
    const paths = routes.map(({ path }) => path);

    expect(new Set(paths).size).toBe(paths.length);
  });
});
