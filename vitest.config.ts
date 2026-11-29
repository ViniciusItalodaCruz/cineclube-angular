import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const resolvePath = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@': resolvePath('./src/app'),
      '@shared': resolvePath('./src/app/shared'),
      '@components': resolvePath('./src/app/shared/ui/components'),
      '@constants': resolvePath('./src/app/shared/constants'),
      '@entities': resolvePath('./src/app/entities'),
      '@features': resolvePath('./src/app/features'),
      '@layout': resolvePath('./src/app/layout'),
    },
  },
});
