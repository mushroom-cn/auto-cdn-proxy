import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: { acp: 'src/cli.ts' },
  outDir: 'dist',
  format: ['esm'],
  platform: 'node',
  target: 'node22',
  clean: true,
  dts: false,
});
