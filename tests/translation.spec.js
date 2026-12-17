// Ағылшын және орыс аудармасы: толықтығы, сандары мен тегтері, сөйлемнің тұтас аударылуы.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ROOT, KEY, LESSONS, MODTESTS, FINAL, test, expect, open } = require("./helpers");

const ctx = { window: {} };
vm.createContext(ctx);
for (const l of ["en", "ru"]) vm.runInContext(fs.readFileSync(path.join(ROOT, "content", `i18n-${l}.js`), "utf8"), ctx);
const { SL_I18N: DICT, SL_I18N_FULL: FULL } = ctx.window;

const KAZ = /[ӘәҒғҚқҢңӨөҰұҮүҺһІі]/, CYR = /[А-Яа-яЁё]|[ӘәҒғҚқҢңӨөҰұҮүҺһІі]/;
// Әдейі қазақша қалдырылған: 'Ә' әрпі (char мысалы, LCD таңбасы) және ән атауы
const clean = (s) => s.replace(/«Менің Қазақстаным»/g, "").replace(/['«]Ә['»]/g, "");
const bad = (l, s) => (l === "en" ? CYR : KAZ).test(clean(s));
// Сандар: 10 000 = 10,000; 2,5 = 2.5
const nums = (s) => (s.replace(/(?<![A-Za-z\d])(\d{1,3})[ ,](\d{3})(?!\d)/g, "$1$2").replace(/,(?=\d)/g, ".").match(/\d+(?:\.\d+)?/g) || []).sort().join(" ");
const tags = (s) => (s.match(/<\/?(?:b|i|code|sub|sup)>/g) || []).sort().join(" ");
// Бірлігі бар таза сандар («2,5 В») ережемен аударылады, сөздікке жазылмайды
const unitOnly = /^(?:[\d\s.,·×/=≈+\-−–()%°]|(?:кОм|Ом|мА|мкс|мс|Гц|см|В|А|с)(?![а-я]))*$/;

function setLang(page, lang) {
  return page.addInitScript(([k, l]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ lang: l })); }, [KEY, lang]);
}
// Экрандағы аударылмаған мәтіндер (оқушының өз мәтіні — .notr — есептелмейді)
const leftovers = (page, lang) => page.evaluate((l) => {
  const re = l === "en" ? /[А-Яа-яЁё]|[ӘәҒғҚқҢңӨөҰұҮүҺһІі]/ : /[ӘәҒғҚқҢңӨөҰұҮүҺһІі]/, out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) if (re.test(w.currentNode.nodeValue) && !w.currentNode.parentElement.closest("textarea,script,style,.notr,#lang")) out.push(w.currentNode.nodeValue.trim());
  for (const e of document.querySelectorAll("[placeholder],[aria-label],[title]")) for (const a of ["placeholder", "aria-label", "title"]) { const v = e.getAttribute(a); if (v && re.test(v)) out.push(v); }
  return out;
}, lang);
const expectClean = async (page, lang, where) => expect((await leftovers(page, lang)).filter((s) => bad(lang, s)), `${lang}: ${where}`).toEqual([]);

test("EN және RU сөздіктерінің кілттері бірдей", () => {
  expect(Object.keys(FULL.en).sort()).toEqual(Object.keys(FULL.ru).sort());
  expect(Object.keys(DICT.en).sort()).toEqual(Object.keys(DICT.ru).sort());
});

for (const lang of ["en", "ru"]) {
  test(`толық сөйлемдер: қазақша әріп қалмаған, тегтері мен сандары сақталған (${lang})`, () => {
    // Әдейі өзгеше: бір тілде санмен, екіншісінде сөзбен айтылған (1 секунд сайын → every second) не тегінің орны басқа
    const numOk = ["Батырманы бұрып орнату", "Тәулік графигі бар интерактив.", "Тәулік бойы analogRead мәні және шамның күйі", "Графикте сызық 1 секунд сайын", "2 есе артады", "2 есе азаяды", "Орындарды басып, көлік қой", "Қосқан бойда сыну"];
    const tagOk = ["Желдеткіш: температура 28 °C-тан", "Ылғалдатқыш: температура 20 °C-тан"];
    const has = (list, k) => list.some((x) => k.startsWith(x));
    const err = [];
    for (const [k, v] of Object.entries(FULL[lang])) {
      if (bad(lang, v)) err.push("қазақша: " + v);
      if (!has(tagOk, k) && tags(k) !== tags(v)) err.push("тег: " + v);
      const ph = (s) => (s.match(/\{(?:\d|\*)\}/g) || []).sort().join();
      if (ph(k) !== ph(v)) err.push("орын: " + v);
      if (!has(numOk, k) && nums(k) !== nums(v)) err.push(`сан: ${k} → ${v}`);
    }
    expect(err).toEqual([]);
  });

  test(`15–34-сабақтардың әр сөйлемі сөздікте тұтас тұр (${lang})`, () => {
    const miss = [];
    const walk = (o, key) => {
      if (["type", "code", "labEx", "labPre"].includes(key)) return;
      if (typeof o === "string") { const s = o.trim(); if (CYR.test(s) && !unitOnly.test(s) && DICT[lang][s] == null && FULL[lang][s] == null) miss.push(s); }
      else if (o && typeof o === "object") for (const k in o) walk(o[k], Array.isArray(o) ? "" : k);
    };
    for (let n = 15; n <= 34; n++) walk(LESSONS[n]);
    for (let m = 4; m <= 8; m++) walk(MODTESTS[m]);
    walk(FINAL);
    expect(miss).toEqual([]);
  });

  test(`34 сабақтың бәрінде аударылмаған мәтін жоқ, тест жауаптары да аударылған (${lang})`, async ({ page }) => {
    test.setTimeout(120000);
    await setLang(page, lang);
    for (let n = 1; n <= 34; n++) {
      await open(page, "lesson-" + n);
      await expectClean(page, lang, "lesson-" + n);
      for (let r = 0; r < 4; r++) { // әр сұрақтың әр жауабын басып, түсіндірмесін көреміз
        await page.evaluate((r) => document.querySelectorAll("#view .q .opts").forEach((o) => o.querySelector(`[data-o="${r}"]`)?.click()), r);
        await page.evaluate(() => new Promise((f) => setTimeout(f)));
        await expectClean(page, lang, `lesson-${n}, жауап ${r + 1}`);
        await page.evaluate(() => document.querySelectorAll("#view [data-reset]").forEach((b) => b.click()));
      }
    }
  });

  test(`қалған беттерде аударылмаған мәтін жоқ (${lang})`, async ({ page }) => {
    await setLang(page, lang);
    for (const h of ["dashboard", "course", "tests", "components", "prefs", "portfolio", "achievements", "challenges", "projects", "teacher", "lab"]) {
      await open(page, h);
      await expectClean(page, lang, h);
      if (h === "tests") for (const [box, qs] of [["#finalT", FINAL], ...[4, 5, 6, 7, 8].map((m) => ["#modt" + m, MODTESTS[m]])]) // сұрақтың өзі аударылған
        await expect(page.locator(box)).toContainText((DICT[lang][qs[0].q] || FULL[lang][qs[0].q]).slice(0, 40));
    }
  });
}

test("<b>, <code> бар сөйлем бөлшектелмей, тұтас аударылады", async ({ page }) => {
  await setLang(page, "en");
  await open(page, "lesson-25");
  const p = page.locator("#s-th p").first();
  await expect(p).toHaveText("A servo has four parts inside: a motor, a gearbox, a potentiometer that measures the angle, and a control board. The board compares the «required angle» with the «current angle» and turns the motor until the difference disappears. This is feedback.");
  await expect(p.locator("b")).toHaveCount(2);
  await open(page, "lesson-5");
  await expect(page.locator("#s-th p").first()).toContainText("setup() runs once, when the board is switched on");
});

test("телефон енінде (390 px) EN/RU сабақтары көлденең шықпайды", async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "prefs");
  for (const lang of ["en", "ru"]) {
    await page.evaluate(([k, l]) => localStorage.setItem(k, JSON.stringify({ lang: l })), [KEY, lang]);
    await page.reload();
    for (let n = 1; n <= 34; n++) {
      await open(page, "lesson-" + n);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${lang} lesson-${n}`).toBeLessThanOrEqual(391);
    }
  }
});

test("саны өзгеретін түсіндірме де аударылады: жылыжай", async ({ page }) => {
  await setLang(page, "ru");
  await open(page, "lesson-30");
  await page.locator("#ia [data-run]").click();
  await expect(page.locator("#ia .fb")).toHaveText(/^Пока нет\. .*(Почва высохла до \d+ %|Влажность достигла \d+ %)/);
  await expectClean(page, "ru", "жылыжай");
});

test("жоба паспорты ағылшынша «if / then» және орысша «если / то» алгоритмін қабылдайды", async ({ page }) => {
  await setLang(page, "en");
  await open(page, "lesson-31");
  const fill = (k, v) => page.locator(`#ia [data-f="${k}"]`).fill(v);
  await fill("title", "Corridor light"); await fill("who", "Teacher");
  await fill("problem", "The corridor light stays on at night"); await fill("cause", "nobody switches it off");
  await page.locator('#ia [value="pir"]').check(); await page.locator('#ia [value="led"]').check();
  await fill("crit", "It turns off within 30 seconds");
  const check = () => page.locator("#ia [data-chk]").click();
  await fill("rule", "The lamp is on when people walk"); await check();
  await expect(page.locator("#idR li.ok")).toHaveCount(4);
  for (const r of ["If there is movement, then turn the lamp on", "Если есть движение, то включить лампу", "Егер қозғалыс болса, онда шам жансын"]) {
    await fill("rule", r); await check();
    await expect(page.locator("#idR li.ok")).toHaveCount(5);
  }
  await open(page, "lesson-34"); // қорғау мәтінінің бастапқы нұсқасы да ағылшынша
  await expect(page.locator('#ia [data-f="d3"]')).toHaveValue(/^Input: PIR sensor\. Processing: .* Output: LED\.$/);
});

test("сертификат аударылады, ал оқушының аты мен жоба атауы өзгермейді", async ({ page }) => {
  await page.addInitScript((k) => {
    const xp = {}; for (let n = 1; n <= 34; n++) for (const s of ["ia", "quiz", "refl", "done"]) xp[`l${n}-${s}`] = { p: 1, t: 1750000000000 };
    for (const s of ["first-code", "l1-classify", "l1-ipo"]) xp[s] = { p: 1, t: 1750000000000 };
    localStorage.setItem(k, JSON.stringify({ lang: "en", name: "Әсел Қуат", xp, proj: { title: "Ақылды шам" } }));
  }, KEY);
  await open(page, "cert");
  await expect(page.locator(".cert")).toContainText("has completed all 34 lessons");
  await expect(page.locator(".cert")).toContainText("Әсел Қуат");
  await expect(page.locator(".cert")).toContainText("Ақылды шам");
  await expectClean(page, "en", "сертификат");
});
