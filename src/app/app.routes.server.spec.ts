import { RenderMode } from '@angular/ssr';
import { describe, expect, it } from 'vitest';

import { serverRoutes } from './app.routes.server';

describe('Server Routes', () => {
  it.each([
    ['', RenderMode.Server],
    ['filmes/:id/detalhes', RenderMode.Server],
    ['favoritos', RenderMode.Client],
    ['busca', RenderMode.Client],
    ['**', RenderMode.Server],
  ])('should configure the rendering mode for "%s"', (path, renderMode) => {
    const route = serverRoutes.find((route) => route.path === path);

    expect(route?.renderMode).toBe(renderMode);
  });

  it('should configure the wildcard route as the last route', () => {
    expect(serverRoutes.at(-1)?.path).toBe('**');
  });

  it('should not contain duplicate paths', () => {
    const paths = serverRoutes.map(({ path }) => path);

    expect(new Set(paths).size).toBe(paths.length);
  });
});
