import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { appConfig } from './app.config';
import { routes } from './app.routes';

describe('App Config', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: appConfig.providers,
    });
  });

  it('should provide application configuration', () => {
    expect(appConfig.providers.length).toBeGreaterThan(0);
  });

  it('should provide the router', () => {
    const router = TestBed.inject(Router);

    expect(router).toBeInstanceOf(Router);
  });

  it('should configure the application routes', () => {
    const router = TestBed.inject(Router);

    expect(router.config.map(({ path }) => path)).toEqual(routes.map(({ path }) => path));
  });
});
