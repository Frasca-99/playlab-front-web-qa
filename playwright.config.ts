import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// O .env é opcional (ver .env.example). process.loadEnvFile é nativo do Node, sem dependência extra.
if (existsSync('.env')) process.loadEnvFile('.env');

const BASE_URL = process.env.BASE_URL ?? 'https://playwrightlab.github.io/';
const CI = !!process.env.CI;

/**
 * Estratégia de compatibilidade (detalhada em docs/estrategia-de-testes.md):
 *  - chromium ........ suíte completa em desktop (referência).
 *  - firefox ......... só as jornadas críticas (@smoke): cobre o motor Gecko sem triplicar o tempo.
 *  - mobile-chrome ... jornadas marcadas com @mobile em Pixel 7 (412 x 839, Chromium).
 *  - mobile-safari ... as mesmas jornadas em iPhone 13 (390 x 664, WebKit): cobre o terceiro motor
 *                      onde ele mais importa, já que todo navegador no iOS usa WebKit.
 */
export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',
  fullyParallel: true,
  // A aplicação é um site público de terceiros: o paralelismo é baixo de propósito (restrição do enunciado).
  workers: CI ? 2 : 3,
  // Sem retries: teste instável se corrige, não se esconde atrás de nova tentativa.
  retries: 0,
  forbidOnly: CI,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: CI
    ? [['github'], ['list'], ['blob'], ['junit', { outputFile: 'test-results/junit.xml' }]]
    : [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]],
  use: {
    baseURL: BASE_URL,
    locale: 'en-US',
    timezoneId: 'America/Sao_Paulo',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    // Evidências só quando ajudam no diagnóstico: nada é gravado em disco se o teste passa.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: '**/responsive/**',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: '**/responsive/**',
      grep: /@smoke/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'mobile-chrome',
      grep: /@mobile/,
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'mobile-safari',
      grep: /@mobile/,
      use: { ...devices['iPhone 13'] },
    },
  ],
});
