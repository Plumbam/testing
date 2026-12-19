const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 45000,
  expect: { timeout: 10000 },
  reporter: 'list',
  use: {
    baseURL: 'https://www.hse.ru',
    locale: 'ru-RU',
    screenshot: 'only-on-failure',
  },
});
