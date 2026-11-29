import { RenderMode } from '@angular/ssr';
import { describe, expect, it } from 'vitest';

import { serverRoutes } from './app.routes.server';

describe('Server Routes', () => {
  it('should configure the wildcard route', () => {
    const route = serverRoutes.find(({ path }) => path === '**');

    expect(route).toBeDefined();
  });

  it('should configure the wildcard route with prerender mode', () => {
    const route = serverRoutes.find(({ path }) => path === '**');

    expect(route?.renderMode).toBe(RenderMode.Prerender);
  });

  it('should not contain duplicate paths', () => {
    const paths = serverRoutes.map(({ path }) => path);

    expect(new Set(paths).size).toBe(paths.length);
  });
});
