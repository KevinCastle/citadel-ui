import { defineConfig, devices } from '@playwright/test';

const port = 5190; // distinto del de `pnpm dev`, para poder tener la demo abierta

// Prueba una compilación propia (dist-e2e) de los paquetes compilados: ejecuta antes `pnpm build`.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  timeout: 60_000, // axe es lento en Firefox
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { baseURL: `http://localhost:${port}`, trace: 'on-first-retry' },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
  webServer: { command: `pnpm exec vite build --mode e2e --outDir dist-e2e && pnpm exec vite preview --outDir dist-e2e --port ${port} --strictPort`, port, reuseExistingServer: false },
});
