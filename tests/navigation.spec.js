const { test, expect, open, APP, LESSONS } = require("./helpers");

const PAGES = ["dashboard", "course", "lab", "components", "playground", "challenges", "projects", "tests", "achievements", "portfolio", "analytics", "teacher", "profile", "prefs"];

test("14 бет мәзірден ашылады және мазмұны бар", async ({ page }) => {
  await open(page);
  for (const p of PAGES) {
    await page.locator(`#nav a[data-r="${p}"]`).click();
    await expect(page.locator(`#nav a[data-r="${p}"]`)).toHaveAttribute("aria-current", "page");
    await expect(page.locator("#view h1")).toHaveCount(1);
    expect((await page.locator("#view").innerText()).length, p).toBeGreaterThan(80);
  }
});

test("34 сабақ беті ашылады: бәрі толық", async ({ page }) => {
  await open(page);
  for (let n = 1; n <= 34; n++) {
    await page.goto(`${APP}#lesson-${n}`);
    const ready = n === 1 || !!LESSONS[n];
    expect(ready, `${n}-сабақ дайын`).toBe(true);
    await expect(page.locator("#s-quiz"), `${n}-сабақ`).toHaveCount(ready ? 1 : 0);
    await expect(page.locator("#view h1")).toHaveCount(1);
    expect((await page.locator("#view").innerText()).length, `${n}-сабақ`).toBeGreaterThan(ready ? 3000 : 150);
  }
});

test("курс картасында 34 сабақ бар", async ({ page }) => {
  await open(page, "course");
  await expect(page.locator("a.les")).toHaveCount(34);
});

test("белгісіз мекенжай басты бетке апарады", async ({ page }) => {
  await open(page, "joq-bet");
  await expect(page.locator('#nav a[data-r="dashboard"]')).toHaveAttribute("aria-current", "page");
});

for (const [lang, word] of [["en", "Settings"], ["ru", "Настройки"]])
  test(`тіл ауысады және сақталады: ${lang}`, async ({ page }) => {
    await open(page, "prefs");
    await page.locator("#lang").selectOption(lang);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator('#nav a[data-r="prefs"]')).toHaveText(word);
    await page.goto(`${APP}#lesson-5`);
    await expect(page.locator("#s-quiz")).toBeVisible();
    // Қазақшаға тән әріптер мәтінде қалмауы керек (код үлгілерінен басқа)
    const left = await page.evaluate(() => {
      const w = document.createTreeWalker(document.querySelector("#view"), NodeFilter.SHOW_TEXT), out = [];
      while (w.nextNode()) if (/[әғқңөұүһіӘҒҚҢӨҰҮҺІ]/.test(w.currentNode.nodeValue) && !w.currentNode.parentElement.closest("pre,code,textarea,.notr")) out.push(w.currentNode.nodeValue.trim());
      return out;
    });
    expect(left).toEqual([]);
  });

for (const hash of [...PAGES, "lesson-1", ...Object.keys(LESSONS).map((n) => `lesson-${n}`), "cert"])
  test(`390 px: көлденең айналдыру жоқ — ${hash}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, hash);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over).toBeLessThanOrEqual(0);
  });

test("390 px: мәзір батырмасы ашады, бет таңдалғанда жабылады", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await page.locator("#menuBtn").click();
  await expect(page.locator("#menuBtn")).toHaveAttribute("aria-expanded", "true");
  await page.locator('#nav a[data-r="course"]').click();
  await expect(page.locator("#menuBtn")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("a.les").first()).toBeVisible();
});
