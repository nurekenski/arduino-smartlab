const { test, expect, open, APP, LESSONS } = require("./helpers");

const PAGES = ["dashboard", "course", "lab", "components", "playground", "challenges", "projects", "tests", "achievements", "portfolio", "analytics", "teacher", "profile", "prefs"];

const MENU = { dashboard: [], lab: ["lab", "challenges", "playground"], components: ["components", "projects"], portfolio: ["portfolio", "analytics", "tests", "achievements", "profile"], teacher: ["teacher", "course"], prefs: [] };
test("мәзір: 4 бөлім + мұғалім, баптау; 14 беттің бәрі ашылады", async ({ page }) => {
  await open(page);
  await expect(page.locator("#nav a")).toHaveCount(4);
  const seen = [];
  const check = async (p) => { await expect(page.locator("#view h1")).toHaveCount(1); expect((await page.locator("#view").innerText()).length, p).toBeGreaterThan(80); seen.push(p); };
  for (const [hub, subs] of Object.entries(MENU)) {
    await page.locator(`[data-g="${hub}"]`).click();
    await expect(page.locator(`[data-g="${hub}"]`)).toHaveAttribute("aria-current", "page");
    await expect(page.locator("#sub a")).toHaveCount(subs.length);
    if (!subs.length) await check(hub);
    for (const p of subs) {
      await page.locator(`#sub a[data-r="${p}"]`).click();
      await expect(page.locator(`#sub a[data-r="${p}"]`)).toHaveAttribute("aria-current", "page");
      await expect(page.locator(`[data-g="${hub}"]`)).toHaveAttribute("aria-current", "page");
      await check(p);
    }
  }
  expect(seen.sort()).toEqual([...PAGES].sort());
});

test("34 сабақ беті ашылады: бәрі толық", async ({ page }) => {
  await open(page);
  for (let n = 1; n <= 34; n++) {
    await open(page, `lesson-${n}`);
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
  await expect(page.locator('#nav a[data-g="dashboard"]')).toHaveAttribute("aria-current", "page");
});

for (const [lang, word] of [["en", "Settings"], ["ru", "Настройки"]])
  test(`тіл ауысады және сақталады: ${lang}`, async ({ page }) => {
    await open(page, "prefs");
    await page.locator("#lang").selectOption(lang);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator('#util a[data-g="prefs"]')).toHaveAttribute("title", word);
    await open(page, "lesson-5");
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

test("390 px: төменгі мәзір әрқашан көрініп тұрады, бөлімді ашады", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "lesson-5");
  for (const a of await page.locator("#nav a").all()) await expect(a).toBeInViewport();
  await page.locator('#nav a[data-g="lab"]').click();
  await expect(page.locator("#cv")).toBeVisible();
});
