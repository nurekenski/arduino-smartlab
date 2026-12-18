const { test, expect, open, APP, LESSONS, MODTESTS, answer, right } = require("./helpers");

const report = (student, xp, extra = {}) => JSON.stringify({ platform: "zero2hero", generated: "16.12.2026", student, xp, lessonsDone: 2, quizzes: { "l1-quiz": { best: 5, max: 5 }, "l2-quiz": { best: 3, max: 5 }, mod1: { best: 6, max: 8 } }, challenges: { c1: 1 }, diagnostic: { sc: 4 }, tinkercad: {}, ...extra });
const load = async (page, text) => { await page.locator("#clsIn").fill(text); await page.locator("#clsGo").click(); };

test("екі есептен сынып кестесі құрылады", async ({ page }) => {
  await open(page, "teacher");
  await load(page, report("Оқушы А", 120) + "\n\nхат мәтіні\n" + report("Оқушы Б", 45));
  await expect(page.locator("#clsMsg")).toHaveText("2 есеп оқылды.");
  await expect(page.locator("#clsOut tbody tr")).toHaveCount(2);
  await expect(page.locator("#clsOut tbody tr").first().locator("td")).toHaveText(["Оқушы А", "120", "2/34", "80%", "1: 6/8", "4/6", "—", "—", "1/4", "0"]);
  await expect(page.locator("#clsCsv")).toBeEnabled();
});

test("бұзылған және бөтен JSON еленбейді", async ({ page }) => {
  await open(page, "teacher");
  await load(page, '{"platform":"zero2hero", қате} {"platform":"Basqa"}');
  await expect(page.locator("#clsMsg")).toHaveText("Жарамды zero2hero есебі табылмады.");
  await expect(page.locator("#clsOut tbody tr")).toHaveCount(0);
  await expect(page.locator("#clsCsv")).toBeDisabled();
});

test("оқушы атындағы HTML орындалмайды", async ({ page }) => {
  await open(page, "teacher");
  await load(page, report("<img src=x onerror=window.__x=1>", 1));
  await expect(page.locator("#clsOut tbody td").first()).toContainText("<img");
  await expect(page.locator("#clsOut img")).toHaveCount(0);
  expect(await page.evaluate(() => window.__x)).toBeUndefined();
});

test("оқушының нақты есебі мұғалім кестесіне түседі", async ({ page }) => {
  await open(page, "profile");
  await page.locator("#nm").fill("Тест Оқушы");
  await page.locator("#nmS").click();
  await open(page, `lesson-3`);
  await answer(page, "#quizN", LESSONS[3].quiz, right);
  await page.goto(`${APP}#tests`);
  await answer(page, "#modt1", MODTESTS[1], right);
  await page.goto(`${APP}#teacher`);
  await page.locator("#exp").click();
  const json = await page.locator("#expv").textContent();
  await load(page, json);
  await expect(page.locator("#clsOut tbody tr td")).toHaveText(["Тест Оқушы", "70", "0/34", "100%", "1: 8/8", "—", "—", "—", "0/4", "0"]);
});

test("прогресті тазалау растаудан кейін ғана жояды", async ({ page }) => {
  await open(page, "lesson-3");
  await answer(page, "#quizN", LESSONS[3].quiz, right);
  await page.goto(`${APP}#prefs`);
  const xp = () => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("smartlab.v1")).xp).length);
  await page.locator("#rst").click();
  expect(await xp()).toBe(1);
  await page.locator("#rstY").click();
  expect(await xp()).toBe(0);
});

test("атау ауысқанға дейінгі есеп (platform: Arduino SmartLab) те оқылады", async ({ page }) => {
  await open(page, "teacher");
  await load(page, report("Ескі Есеп", 10).replace('"platform":"zero2hero"', '"platform":"Arduino SmartLab"'));
  await expect(page.locator("#view")).toContainText("Ескі Есеп");
});
