// Сайт құрылымы: плата-карта және бес қадамдық сабақ.
const { KEY, LESSONS, MODTESTS, test, expect, open, state, answer, right, reflect, APP } = require("./helpers");

const done = (page, upto) => page.addInitScript(([k, n]) => {
  if (localStorage.getItem(k)) return;
  const xp = { "l1-classify": { p: 1, t: 1 }, "l1-ipo": { p: 1, t: 1 } };
  for (let i = 1; i <= n; i++) for (const s of ["ia", "quiz", "refl", "done"]) xp[`l${i}-${s}`] = { p: 1, t: 1 };
  localStorage.setItem(k, JSON.stringify({ xp }));
}, [KEY, upto]);
const step = async (page, n, k) => { await page.goto(`${APP}#lesson-${n}-${k}`); await expect(page.locator(`.step[data-step="${k}"]`)).toBeVisible(); };

test("карта: 34 шам, басында бәрі сөнік, бірінші сабаққа бір батырма", async ({ page }) => {
  await open(page);
  await expect(page.locator(".led")).toHaveCount(34);
  await expect(page.locator(".led.on")).toHaveCount(0);
  await expect(page.locator(".led.nx")).toHaveText("1");
  await page.locator(".go .btn").click();
  await expect(page.locator("#view h1")).toHaveText("1. Arduino дегеніміз не?");
  // басты беттегі сілтеме: интерактивті баннер
  await page.goto(APP + "#dashboard"); await page.reload();
  await page.locator('a[href="banner.html"]').click();
  await expect(page.locator("#H [data-go]")).toHaveCount(22);
  for (const [go, title] of [["problem", "Мәселе"], ["module-6", "Моторларды басқару"], ["site", "Курс сайты"]]) {
    await page.locator(`#H [data-go="${go}"]`).first().click();
    await expect(page.locator("#dt")).toHaveText(title);
    await page.locator("#back").click();
  }
  await page.locator('[data-go="practice"]').click();
  await page.locator("#lux").fill("200"); await expect(page.locator("#lamp")).toHaveText("ЖАНДЫ");
  await page.locator("#lux").fill("300"); await expect(page.locator("#lamp")).toHaveText("СӨНДІ");
});

test("карта: аяқталған сабақтың шамы жанады, келесісі белгіленеді, модуль өзі ашылады", async ({ page }) => {
  await done(page, 16);
  await open(page);
  await expect(page.locator(".led.on")).toHaveCount(16);
  await expect(page.locator(".led.nx")).toHaveText("17");
  await expect(page.locator(".go .btn")).toHaveAttribute("href", "#lesson-17");
  await expect(page.locator("#mp h2")).toHaveText("Сенсорлар");
  await page.locator('.mb[data-m="7"]').click();
  await expect(page.locator("#mp h2")).toHaveText("Ақылды жүйелер");
  await expect(page.locator("#mp .ls")).toHaveCount(3);
  await page.locator('#mp a[href="#tests-7"]').click();
  await expect(page.locator("#modt7")).toBeInViewport();
  await expect(page.locator("#modt7")).toContainText(MODTESTS[7][0].q);
});

test("әр сабақта бес қадам бар, ешқандай бөлім жоғалмаған, бір уақытта бір қадам көрінеді", async ({ page }) => {
  await open(page);
  const common = ["s-mot", "s-th", "s-terms", "s-act", "s-lab", "s-task", "s-dbg", "s-mis", "s-quiz", "s-refl", "s-goal", "s-vid", "s-crit", "s-meth"];
  for (let n = 1; n <= 34; n++) {
    await page.goto(`${APP}#lesson-${n}`);
    await expect(page.locator("#view h1")).toHaveText(new RegExp(`^${n}\\. `));
    const r = await page.evaluate(() => ({ ids: [...document.querySelectorAll(".step .blk")].map((e) => e.id), vis: [...document.querySelectorAll(".step:not([hidden])")].map((e) => e.dataset.step), empty: [...document.querySelectorAll(".step")].filter((e) => !e.textContent.trim()).length }));
    for (const id of [...common, n === 1 ? "s-ipo" : "s-comp", ...(n === 1 || LESSONS[n].code ? ["s-code"] : [])]) expect(r.ids, `${n}-сабақ`).toContain(id);
    expect(r.vis).toEqual(["1"]);
    expect(r.empty).toBe(0);
  }
});

test("қадамдар: Келесі/Артқа, мекенжай, бет жаңарса сол қадамда қалады", async ({ page }) => {
  await open(page);
  await page.goto(`${APP}#lesson-17`);
  for (const k of ["2", "3", "4", "5"]) {
    await page.locator(`.pager [data-st="${k}"]`).click();
    await expect(page.locator(`.step[data-step="${k}"]`)).toBeVisible();
    await expect(page.locator(".step:visible")).toHaveCount(1);
    await expect(page).toHaveURL(new RegExp(`#lesson-17-${k}$`));
  }
  await expect(page.locator('.pager a[href="#lesson-18"]')).toBeVisible();
  await page.locator('.pager [data-st="4"]').click();
  await page.reload();
  await expect(page.locator('.step[data-step="4"]')).toBeVisible();
  await page.goto(`${APP}#lesson-17`);
  await expect(page.locator('.step[data-step="4"]')).toBeVisible();
});

test("тесттегі жауап қадам ауысқанда жоғалмайды; орындалған қадам белгіленеді; сабақ аяқталса, шамы жанады", async ({ page }) => {
  await page.addInitScript(([k]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ xp: { "l17-ia": { p: 25, t: 1 } } })); }, [KEY]);
  await step(page, 17, 5);
  await answer(page, "#quizN", LESSONS[17].quiz.slice(0, 2), right);
  await page.locator('.stp [data-st="1"]').click();
  await page.locator('.stp [data-st="5"]').click();
  await expect(page.locator("#quizN .fb")).toHaveCount(2);
  for (let i = 2; i < 5; i++) await page.locator(`#quizN [data-q="${i}"][data-o="${right(LESSONS[17].quiz[i])}"]`).click();
  await expect(page.locator('.stp [data-st="5"]')).not.toHaveClass(/ok/);
  await reflect(page);
  await expect(page.locator('.stp [data-st="5"]')).toHaveClass(/ok/);
  await expect(page.locator('.stp [data-st="2"]')).toHaveClass(/ok/);
  await expect(page.locator("#l1tag")).toHaveText("Аяқталды");
  await page.locator(".crumb a").click();
  await expect(page.locator(".led.on")).toHaveText(["17"]);
});

test("мұғалім материалы оқушы қадамдарында жоқ, бөлек батырмада", async ({ page }) => {
  await open(page);
  await page.goto(`${APP}#lesson-20`);
  for (const k of ["1", "2", "3", "4", "5"]) {
    await page.locator(`.stp ol [data-st="${k}"]`).click();
    for (const id of ["s-goal", "s-vid", "s-crit", "s-meth"]) await expect(page.locator("#" + id)).toBeHidden();
  }
  await page.locator('.stp [data-st="t"]').click();
  for (const id of ["s-goal", "s-vid", "s-crit", "s-meth"]) await expect(page.locator("#" + id)).toBeVisible();
});

test("жоғарғы жолақтан тіл ауысады", async ({ page }) => {
  await open(page);
  await page.locator("#langT").selectOption("ru");
  await expect(page.locator("#view h1")).toHaveText("Каждый урок — одна лампа. Зажги все 34!");
  expect((await state(page)).lang).toBe("ru");
  await page.locator('.mb[data-m="4"]').click();
  await expect(page.locator("#mp .out")).toContainText("загорается в темноте");
});

test("390 px: карта мен әр қадам экраннан шықпайды (үш тілде)", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  for (const lang of ["kk", "en", "ru"]) {
    await page.evaluate(([k, l]) => localStorage.setItem(k, JSON.stringify({ lang: l })), [KEY, lang]);
    await page.goto(APP + "#dashboard"); await page.reload();
    const w = () => page.evaluate(() => document.documentElement.scrollWidth);
    expect(await w()).toBeLessThanOrEqual(390);
    for (const n of [1, 5, 14, 17, 24, 31, 34]) for (const k of ["1", "2", "3", "4", "5", "t"]) { await step(page, n, k); expect(await w(), `${lang} ${n}-${k}`).toBeLessThanOrEqual(390); }
  }
});
