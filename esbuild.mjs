import * as esbuild from 'esbuild';

const production = process.argv.includes('--production');

const shared = {
  bundle: true,
  minify: production,
  sourcemap: !production,
  platform: 'node',
  logLevel: 'info',
};

await esbuild.build({
  ...shared,
  entryPoints: ['src/extension.ts'],
  format: 'cjs',
  outfile: 'dist/extension.js',
  external: ['vscode'],
});

await esbuild.build({
  ...shared,
  entryPoints: ['src/cli.ts'],
  format: 'esm',
  outfile: 'dist/cli.mjs',
});
