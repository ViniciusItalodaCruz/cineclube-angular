import { describe, expect, it } from 'vitest';

import { appConfig } from './app.config';
import { config } from './app.config.server';

describe('App Server Config', () => {
  it('should provide server application configuration', () => {
    expect(config).toBeDefined();
    expect(config.providers.length).toBeGreaterThan(0);
  });

  it('should preserve the application providers', () => {
    expect(config.providers).toEqual(expect.arrayContaining(appConfig.providers));
  });

  it('should include additional server providers', () => {
    expect(config.providers.length).toBeGreaterThan(appConfig.providers.length);
  });

  it('should preserve the application providers order', () => {
    expect(config.providers.slice(0, appConfig.providers.length)).toEqual(appConfig.providers);
  });
});
