// Автотесттер: npm install && npx playwright install chromium && npm test
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  workers: 2,            // симуляция нақты уақытпен жүреді: артық жүктеме уақытты бұзады
  retries: 0,            // кездейсоқ өтетін тест жасырылмасын
  reporter: [["list"]],
  use: {
    browserName: "chromium",
    viewport: { width: 1440, height: 900 },
    locale: "kk-KZ",
    trace: "retain-on-failure",
  },
});
