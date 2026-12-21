import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  clean: true,
  sourcemap: true,
  // Next.js (App Router): los componentes usan estado y contexto, así que son de cliente.
  banner: { js: "'use client';" },
  external: ['react', 'react-dom', 'react/jsx-runtime'],
});
