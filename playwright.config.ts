import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';
import process from 'node:process';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',

  fullyParallel: false,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : 1,

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],

  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },

  use: {
    baseURL: 'http://localhost:5173',

    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    ...devices['Desktop Chrome'],
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],

  webServer: [
    {
      command: 'npm run dev -- --host localhost',
      cwd: path.resolve(process.cwd(), 'frontend'),
      url: 'http://localhost:5173',
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
    {
      command: 'python manage.py runserver 127.0.0.1:8000 --noreload',
      cwd: path.resolve(process.cwd(), 'backend'),
      url: 'http://127.0.0.1:8000/api/health/',
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
  ],
});