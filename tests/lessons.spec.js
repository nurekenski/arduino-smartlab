const { test, expect, open, state, xpOf, hasXp, slide, answer, right, wrong, match, reflect, LESSONS, MODTESTS, FINAL, APP } = require("./helpers");

const clickN = async (loc, n) => { for (let i = 0; i < n; i++) await loc.click(); };

// Сабақтың негізгі белсенділігін нақты басулармен соңына дейін орындау.
// Жаңа сабақ қосылса, осында жазу міндетті: төмендегі бірінші тест соны тексереді.
const ACT = {
  2: async (page) => {
    await page.locator('#ia [data-m="find"]').click();
    await page.locator('#ia [data-hs="jack"]').click(); // қате жауап
    await expect(page.locator("#ia .fb.w")).toContainText("Қайта ізде");
    for (const k of ["usb", "ana", "chip", "reset", "L", "jack"]) await page.locator(`#ia [data-hs="${k}"]`).click();
  },
  3: async (page) => {
    await page.locator("#ohR").selectOption("47");
    await page.locator("#ohS").click();
    await expect(page.locator("#ia .fb.w")).toContainText("Қауіпті"); // 3 В / 47 Ом = 63,8 мА
    expect(await hasXp(page, "l3-ia")).toBe(false);
    await page.locator("#ohR").selectOption("220"); // 3 В / 220 Ом = 13,6 мА
    await expect(page.locator("#ia")).toContainText("13.6 мА");
  },
  4: async (page) => {
    const a = (k) => page.locator(`#ia [data-a="${k}"]`);
    await page.locator("#ideB").selectOption("uno");
    await a("verify").click();
    await expect(page.locator("#ia .idelog")).toContainText("expected ';'");
    await a("fix").click();
    await page.locator("#ideP").selectOption("COM3");
    await a("verify").click();
    await a("upload").click();
    await a("mon").click();
  },
  5: async (page) => {
    await page.locator("#ia [data-chk]").click();
    await expect(page.locator("#ia .fb.w")).toBeVisible();
    const ans = ["void setup() {", "  pinMode(13, OUTPUT);", "}", "void loop() {", "  digitalWrite(13, HIGH);", "  delay(1000);", "  digitalWrite(13, LOW);", "  delay(1000);", "}"];
    for (let i = 0; i < ans.length; i++) {
      const cur = await page.locator("#ia .ord code").evaluateAll((e) => e.map((x) => x.textContent));
      for (let j = cur.indexOf(ans[i], i); j > i; j--) await page.locator(`#ia [data-up="${j}"]`).click();
    }
    await page.locator("#ia [data-chk]").click();
  },
  6: (page) => match(page, "#vmatch", ["int", "float", "bool", "char", "int", "float", "bool"]),
  7: async (page) => {
    const p = (n) => page.locator(`#ia [data-p="${n}"]`), next = page.locator("#ia [data-next]");
    await expect(next).toHaveCount(0);
    await p(9).click(); await next.click();                                     // тек қызыл
    await p(9).click(); await p(10).click(); await p(11).click(); await next.click(); // сары + жасыл
    await p(9).click(); await next.click();                                     // үшеуі
  },
  8: async (page) => {
    await page.locator("#ifall").click();
    await expect(page.locator("#ia .fb.w")).toContainText("мәнде қате");
    await page.locator("#ifo").selectOption("<=");
    await page.locator("#ift").fill("300"); await page.locator("#ift").blur();
    await page.locator("#ifa").selectOption("HIGH");
    await page.locator("#ifb").selectOption("LOW");
    await page.locator("#ifall").click();
    await expect(page.locator("#ia .fb.w")).toContainText("1 мәнде қате"); // шекара: 300
    expect(await hasXp(page, "l8-ia")).toBe(false);
    await page.locator("#ifo").selectOption("<");
    await page.locator("#ifall").click();
  },
  9: async (page) => {
    await page.locator("#la0").fill("5"); await page.locator('#ia [data-ck="0"]').click();
    await expect(page.locator("#ia .fb.w")).toBeVisible();
    for (const [k, v] of [[0, 4], [1, 3], [2, 5], [3, 4]]) { await page.locator(`#la${k}`).fill(String(v)); await page.locator(`#ia [data-ck="${k}"]`).click(); }
  },
  10: async (page) => {
    await page.locator("#bsc").click(); // t = 500 → 1 Гц, ал нысана 2 Гц
    await expect(page.locator("#ia .fb.w")).toContainText("Тым сирек");
    for (const t of [250, 100, 500]) { await slide(page.locator("#bst"), t); await page.locator("#bsc").click(); }
  },
  11: async (page) => {
    await page.locator("#ia [data-play]").click(); // 3 кадр жеткіліксіз
    expect(await hasXp(page, "l11-ia")).toBe(false);
    await page.locator("#ia [data-play]").click();
    await clickN(page.locator("#ia [data-addf]"), 3);
    await page.locator('#ia [data-k="4"][data-i="1"]').click();
    await page.locator("#ia [data-play]").click();
  },
  12: async (page) => {
    await page.locator("#rmc").click();
    await expect(page.locator("#ia .fb.w")).toContainText("Әлі алыс");
    for (const c of [[255, 255, 0], [0, 255, 255], [255, 128, 0]]) {
      for (const [i, k] of ["r", "g", "b"].entries()) await slide(page.locator(`#rm${k}`), c[i]);
      await page.locator("#rmc").click();
    }
  },
  13: async (page) => {
    await page.locator('#ia [data-hz="440"]').click();
    await page.locator('#ia [data-hz="262"]').click(); // қате нота: тапсырма ілгерілемейді
    await expect(page.locator("#ia")).toContainText("Тапсырма 2 / 3");
    await page.locator('#ia [data-hz="330"]').click();
    await slide(page.locator("#bzf"), 1200);
    await page.locator("#bzp").click();
  },
  14: async (page) => {
    await page.locator("#ia [data-chk]").click();
    await expect(page.locator("#ia .fb.w")).toContainText("Жасылдан кейін сары");
    // G,R,Y,RY → G,Y,R,RY
    await page.locator('#ia [data-up="2"]').click();
    await page.locator("#ia [data-chk]").click();
  },
  15: async (page) => {
    const chk = page.locator("#ia [data-chk]"), push = page.locator("#ia [data-push]"), val = page.locator("#puV");
    await chk.click();
    await expect(page.locator("#ia .fb.w")).toContainText("Алдымен тәжірибе");
    for (const [m, up, down] of [[0, null, "HIGH"], [1, "LOW", "HIGH"], [2, "HIGH", "LOW"]]) {
      await page.locator(`#ia [data-m="${m}"]`).click();
      if (up) await expect(val).toHaveText(up);
      await push.hover(); await page.mouse.down();
      await expect(val).toHaveText(down);
      await page.mouse.up();
    }
    const ans = { "0-0": "шу", "0-1": "HIGH", "1-0": "LOW", "1-1": "HIGH", "2-0": "HIGH", "2-1": "HIGH" };
    for (const [k, v] of Object.entries(ans)) await page.locator(`#ia [data-a="${k}"]`).selectOption(v);
    await chk.click();
    await expect(page.locator("#ia .fb.w")).toContainText("5 / 6");
    await page.locator('#ia [data-a="2-1"]').selectOption("LOW");
    await chk.click();
  },
  16: async (page) => {
    const chk = page.locator("#adc");
    await chk.click();
    await expect(page.locator("#ia .fb.w")).toContainText("Кернеу аз");
    await slide(page.locator("#adv"), 512); await chk.click();
    await slide(page.locator("#adv"), 258); await chk.click();
    await page.locator("#ada").fill("51"); await chk.click();
    await expect(page.locator("#ia .fb.w")).toContainText("0–255");
    await page.locator("#ada").fill("205"); await chk.click();
  },
  17: async (page) => {
    const go = async (on, off, msg) => { await slide(page.locator("#alO"), on); await slide(page.locator("#alF"), off); await page.locator("#alR").click(); if (msg) await expect(page.locator("#ia .fb.w")).toContainText(msg); };
    await go(700, 650, "керісінше");
    await go(0, 600, "Түнде");
    await go(300, 1000, "Күндіз");
    for (const t of [60, 200, 400, 600, 700]) await go(t, t, "жыпылықтады"); // бір шек ешқашан жеткіліксіз
    expect(await hasXp(page, "l17-ia")).toBe(false);
    await go(250, 600);
  },
  18: async (page) => {
    const set = async (o1, a, j, o2, b) => {
      for (const [k, v] of [["o1", o1], ["j", j], ["o2", o2]]) await page.locator(`#ia [data-s="${k}"]`).selectOption(v);
      for (const [k, v] of [["a", a], ["b", b]]) { const i = page.locator(`#ia [data-s="${k}"]`); await i.fill(String(v)); await i.blur(); }
      await page.locator("#ia [data-chk]").click();
    };
    await set(">", 28, "&&", ">", 70);
    await expect(page.locator("#ia .fb.w")).toContainText("жағдайда қате");
    await set(">", 28, "||", ">", 70);
    await set(">", 20, "&&", "<", 30);
  },
  19: async (page) => {
    const go = async (v) => { await page.locator("#ecA").fill(v); await page.locator("#ia [data-chk]").click(); };
    for (const [i, d] of ["10", "35", "120"].entries()) {
      await page.locator("#ia [data-ping]").click();
      await expect(page.locator("#ecA")).toBeVisible();
      await expect(page.locator("#ia svg")).toContainText(["583", "2041", "6997"][i]);
      if (!i) { await go("20"); await expect(page.locator("#ia .fb.w")).toContainText("Екі есе көп"); }
      await go(d);
    }
  },
  20: async (page) => {
    for (const [i, a] of [1, 1, 0, 1, 0, 1].entries()) { // 2-жағдайда әдейі қате болжам: 5/6 жеткілікті
      await page.locator(`#ia [data-e="${i}"]`).first().click();
      await page.locator(`#ia [data-p="${a}"]`).click();
      await expect(page.locator(`#ia .fb.${i === 1 ? "w" : "r"}`)).toBeVisible();
    }
  },
  21: async (page) => {
    const chk = page.locator("#ia [data-chk]"), cur = page.locator("#ldC");
    await chk.click();
    await expect(page.locator("#ia .fb.w")).toContainText("қалыпты");
    await slide(cur, 14); await chk.click();
    await slide(cur, 38); await chk.click();
    await page.locator("#ldA").fill("2500"); await chk.click();
    await expect(page.locator("#ia .fb.w")).toContainText("қосындысы");
    await page.locator("#ldA").fill("500"); await chk.click();
  },
  22: async (page) => {
    const put = async (t, c, r) => { await page.locator("#leC").fill(String(c)); await page.locator("#leR").fill(String(r)); await page.locator("#leT").fill(t); await page.locator("#ia [data-go]").click(); };
    await put("SMARTLAB", 0, 0);
    await expect(page.locator("#ia .fb.w")).toContainText("4 бағанға солға");
    await page.locator("#ia [data-clr]").click();
    await put("SMARTLAB", 4, 0);
    await put("24 C", 12, 1);
    await page.locator("#ia [data-o]", { hasText: "delay(2000)" }).click();
    await expect(page.locator("#ia .fb.w")).toBeVisible();
    await page.locator("#ia [data-o]", { hasText: 'lcd.print(" ")' }).click();
  },
  23: async (page) => {
    const px = (x, y) => page.locator(`#ia [data-x="${x}"][data-y="${y}"]`).click(), chk = page.locator("#ia [data-chk]");
    await px(3, 12 - 1); await chk.click();
    await expect(page.locator("#ia .fb.w")).toContainText("Жетіспейтін пиксель: 1, артық: 1");
    await page.locator("#ia [data-clr]").click();
    await page.locator("#pxX").fill("12"); await page.locator("#pxY").fill("3"); await page.locator("#ia [data-tog]").click(); await chk.click();
    for (let i = 0; i < 8; i++) await px(2 + i, 9 - i);
    await chk.click();
    for (let x = 3; x <= 10; x++) { await px(x, 2); await px(x, 6); }
    for (let y = 3; y <= 5; y++) { await px(3, y); await px(10, y); }
    await chk.click();
  },
  24: async (page) => {
    const chk = page.locator("#ia [data-chk]");
    await page.locator('#ia [data-s="a"]').click(); await chk.click();
    await expect(page.locator("#ia .fb.w")).toContainText("Жетіспейді: b, d, e, g");
    await page.locator('#ia [data-s="a"]').click();
    for (const d of ["abdeg", "acdfg", "abc", "abcdfg"]) { for (const k of d) await page.locator(`#ia [data-s="${k}"]`).click(); await chk.click(); }
  },
  25: async (page) => {
    const chk = page.locator("#ia [data-chk]");
    await chk.click();
    await expect(page.locator("#ia .fb.w")).toContainText("Тағы 45° азайт");
    await slide(page.locator("#saR"), 47); await chk.click();
    await slide(page.locator("#saR"), 118); await chk.click();
    await page.locator("#saA").fill("7200"); await chk.click();
    await expect(page.locator("#ia .fb.w")).toContainText("қадам 5°");
    await page.locator("#saA").fill("1440"); await chk.click();
  },
  26: async (page) => {
    const run = page.locator("#ia [data-run]"), cell = (j, i) => page.locator(`#ia [data-j="${j}"][data-i="${i}"]`).click();
    await cell(0, 0); await cell(1, 2); await cell(2, 1); await cell(3, 3); await run.click(); // 1 → 3: қарама-қарсы орам
    await expect(page.locator("#ia .fb.w")).toContainText("қарама-қарсы");
    await page.locator("#ia [data-clr]").click();
    for (let i = 0; i < 4; i++) await cell(i, i);
    await run.click();
    await expect(page.locator("#ia")).toContainText("Тапсырма 2 / 3");
    await run.click(); // сол рет екінші тапсырмаға жарамайды
    await expect(page.locator("#ia .fb.w")).toContainText("керісінше");
    await page.locator("#ia [data-clr]").click();
    for (let i = 0; i < 4; i++) { await cell(i, (4 - i) % 4); await cell(i, (7 - i) % 4); } // екі орамнан, кері
    await run.click();
    await page.locator("#coA").fill("512"); await page.locator("#ia [data-chk]").click();
  },
  27: async (page) => {
    const go = async (o, w) => { await slide(page.locator("#gaO"), o); await slide(page.locator("#gaW"), w); await page.locator("#ia [data-run]").click(); await expect(page.locator("#ia .req li")).toHaveCount(4, { timeout: 8000 }); };
    await go(15, 0);
    await expect(page.locator("#ia .req li.ok")).toHaveCount(2);
    expect(await hasXp(page, "l27-ia")).toBe(false);
    await go(35, 2);
  },
  28: async (page) => {
    const set = (d, i, v) => page.locator(`#ia [data-d="${d}"][data-i="${i}"]`).selectOption(v), chk = page.locator("#ia [data-chk]");
    await set(0, 0, "1"); await set(0, 1, "1"); await set(1, 2, "1"); await set(2, 1, "1"); await set(2, 3, "0");
    await chk.click();
    await expect(page.locator("#ia .fb.w")).toHaveCount(1); // желдеткіш: үйде адам бар ма — ұмытылды
    await set(1, 3, "1"); await chk.click();
  },
  29: async (page) => {
    const chk = page.locator("#ia [data-chk]"), slot = (i) => page.locator(`#ia [data-s="${i}"]`).click();
    await chk.click();
    await expect(page.locator("#ia .fb.w")).toContainText("2, 5, 6");
    await slide(page.locator("#paL"), 55); await chk.click();
    await slot(1); await slot(4); await chk.click();
    await page.locator('#ia [data-g="1"]').click();
    await expect(page.locator("#ia .fb.w")).toContainText("Әлі 1 бос орын");
    await slot(5); await page.locator('#ia [data-g="1"]').click();
  },
  30: async (page) => {
    const go = async (a, b, m) => { await slide(page.locator("#grO"), a); await slide(page.locator("#grF"), b); await page.locator("#ia [data-run]").click(); if (m) await expect(page.locator("#ia .fb.w")).toContainText(m); };
    await go(20, 60, "кепті"); await go(40, 85, "ертерек өшір"); await go(45, 45, "алшақтат");
    await go(40, 60);
  },
  31: async (page) => {
    const f = (k, v) => page.locator(`#ia [data-f="${k}"]`).fill(v), chk = page.locator("#ia [data-chk]");
    await chk.click();
    await expect(page.locator("#idR .fb.w")).toBeVisible();
    await f("title", "Дәліз шамы"); await f("who", "Кезекші"); await f("problem", "Кезекші дәліздегі шамды күнде қолмен өшіреді"); await f("cause", "шам автоматты емес");
    await page.locator('#ia [value="pir"]').check(); await page.locator('#ia [value="led"]').check();
    await f("rule", "Егер қозғалыс болса, онда шам жансын"); await f("crit", "Шам тез жанады, жақсы істейді"); await chk.click();
    await expect(page.locator("#idR li:not(.ok)")).toHaveText(["Критерийде сан бар"]);
    await f("crit", "10 сынақтың 9-ында 2 секунд ішінде жанады"); await chk.click();
  },
  32: async (page) => {
    const set = (r, v) => page.locator(`#ia [data-r="${r}"]`).selectOption(v), chk = page.locator("#ia [data-chk]"), bad = page.locator("#ia .fb.w");
    for (const [r, v] of [["ldr.бөлгіш", "A4"], ["pir.OUT", "1"], ["servo.сигнал", "9"], ["rgb.R", "10"], ["rgb.G", "5"], ["rgb.B", "7"], ["lcd.SDA", "A4"], ["lcd.SCL", "A5"]]) await set(r, v);
    await chk.click();
    for (const t of ["A4-пинде қақтығыс", "Serial үшін", "Servo кітапханасы", "ШИМ пині керек"]) await expect(bad).toContainText(t);
    await set("ldr.бөлгіш", "A0"); await set("pir.OUT", "2"); await set("rgb.R", "3"); await set("rgb.B", "6"); await chk.click();
  },
  33: async (page) => {
    const t = (i, k) => page.locator(`#ia [data-t="${i}"][data-k="${k}"]`), chk = page.locator("#ia [data-chk]");
    for (let i = 0; i < 3; i++) { await t(i, "cond").fill("Мән " + (499 + i)); await t(i, "exp").fill("шам жанады"); await t(i, "act").fill(i ? "жанды" : "жанбады"); await t(i, "res").selectOption(i ? "ok" : "no"); }
    await chk.click();
    await expect(page.locator("#tlR li.ok")).toHaveCount(1);
    await t(1, "edge").check(); await page.locator('#ia [data-f="fix"]').fill("Шартты > орнына >= деп өзгерттім"); await chk.click();
    await expect(page.locator("#tlR")).toContainText("өткені 2, өтпегені 1");
  },
  34: async (page) => {
    const chk = page.locator("#ia [data-chk]");
    for (let i = 1; i <= 5; i++) await page.locator(`#ia [data-f="d${i}"]`).fill("Осы бөлімде айтылатын мәтін");
    for (let i = 0; i < 5; i++) await page.locator(`#ia [data-rb="${i}"]`).selectOption("2");
    await chk.click();
    await expect(page.locator("#dfR li.ok")).toHaveCount(2); // сан мен таймер жоқ
    await page.locator('#ia [data-f="d4"]').fill("10 сынақтың 9-ы сәтті өтті"); await page.locator("#ia [data-tm]").click(); await chk.click();
  },
};

test("әр дайын сабақтың белсенділік тесті бар", () => {
  expect(Object.keys(ACT)).toEqual(Object.keys(LESSONS));
});

test("сабақ деректері толық: 5 сұрақ, бір дұрыс жауап, түсіндірме", () => {
  for (const [n, L] of Object.entries(LESSONS)) {
    expect(L.quiz.length, `${n}-сабақ`).toBe(5);
    for (const q of L.quiz) { expect(q.o.filter((o) => o[1]).length, q.q).toBe(1); expect(q.e.length, q.q).toBeGreaterThan(10); }
    for (const k of ["obj", "out", "prior", "mot", "terms", "theory", "video", "guided", "task", "mist", "crit", "meth"]) expect(L[k]?.length, `${n}-сабақ: ${k}`).toBeGreaterThan(0);
    expect(!!(L.circuit || L.noCircuit), `${n}-сабақ: схема не түсіндірме`).toBe(true);
  }
  for (const [k, qs] of Object.entries(MODTESTS)) { expect(qs.length, `${k}-модуль`).toBe(8); for (const q of qs) expect(q.o.filter((o) => o[1]).length, q.q).toBe(1); }
});

test("1-сабақ: топтау, сәйкестендіру, тест, рефлексия → аяқталды", async ({ page }) => {
  await open(page, "lesson-1");
  for (let i = 0; i < 10; i++) await page.locator(`#classify [data-i="${i}"][data-v="${i < 6 ? 1 : 0}"]`).click();
  await expect(page.locator("#classify")).toContainText("Дұрыс: 10");
  await match(page, "#ipo", ["in", "in", "in", "pr", "out", "out", "out"]);
  await expect(page.locator("#l1tag")).toContainText("2 / 4");
  for (let i = 0; i < 5; i++) await page.locator(`#quiz1 [data-q="${i}"][data-o="0"]`).click();
  await expect(page.locator("#quiz1")).toContainText("Нәтиже: 5 / 5");
  await reflect(page);
  await expect(page.locator("#l1tag")).toHaveText("Аяқталды");
  expect(await hasXp(page, "l1-done")).toBe(true);
});

for (const n of Object.keys(LESSONS))
  test(`${n}-сабақ: белсенділік, тест, рефлексия → аяқталды`, async ({ page }) => {
    const L = LESSONS[n], tag = page.locator("#l1tag");
    await open(page, `lesson-${n}`);
    await expect(tag).toContainText("0 / 3");
    await ACT[n](page);
    expect(await hasXp(page, `l${n}-ia`)).toBe(true);
    await expect(tag).toContainText("1 / 3");
    await answer(page, "#quizN", L.quiz, right);
    await expect(page.locator("#quizN")).toContainText("Нәтиже: 5 / 5");
    await expect(tag).toContainText("2 / 3");
    await reflect(page);
    await expect(tag).toHaveText("Аяқталды");
    expect(await hasXp(page, `l${n}-done`)).toBe(true);
  });

test("XP бір рет қана беріледі: қайталау мен бетті жаңартудан кейін өзгермейді", async ({ page }) => {
  await open(page, "lesson-7");
  await ACT[7](page);
  await answer(page, "#quizN", LESSONS[7].quiz, right);
  await reflect(page);
  const before = await xpOf(page);
  expect(before).toBe(25 + 30 + 10 + 30); // модель + тест + рефлексия + сабақ
  await page.reload();
  await ACT[7](page);
  await answer(page, "#quizN", LESSONS[7].quiz, right);
  await reflect(page);
  expect(await xpOf(page)).toBe(before);
  expect((await state(page)).quiz["l7-quiz"].tries).toBe(2);
});

test("тест: 3/5-тен төмен нәтиже XP бермейді, ең жақсы нәтиже сақталады", async ({ page }) => {
  const qs = LESSONS[6].quiz;
  await open(page, "lesson-6");
  await answer(page, "#quizN", qs, wrong);
  await expect(page.locator("#quizN .fb.w")).toHaveCount(5);
  expect(await hasXp(page, "l6-quiz")).toBe(false);
  await page.locator("#quizN [data-reset]").click();
  await answer(page, "#quizN", qs, right);
  await page.locator("#quizN [data-reset]").click();
  await answer(page, "#quizN", qs, wrong);
  expect((await state(page)).quiz["l6-quiz"]).toEqual({ best: 5, tries: 3, last: 0, max: 5 });
});

test("қысқа рефлексия сақталады, бірақ талап орындалмайды", async ({ page }) => {
  await open(page, "lesson-2");
  await page.locator("#r1").fill("ок");
  await page.locator('[data-act="saveReflN"]').click();
  await expect(page.locator("#reflmsg")).toContainText("үш сұраққа да");
  expect(await hasXp(page, "l2-refl")).toBe(false);
  await page.reload();
  await expect(page.locator("#r1")).toHaveValue("ок");
});

for (const k of Object.keys(MODTESTS))
  test(`${k}-модуль тесті бағаланады`, async ({ page }) => {
    await open(page, "tests");
    await answer(page, `#modt${k}`, MODTESTS[k], right);
    await expect(page.locator(`#modt${k}`)).toContainText("Нәтиже: 8 / 8");
    expect(await hasXp(page, `mod${k}`)).toBe(true);
  });

test("тест нұсқалары араластырылады: дұрыс жауап әрқашан бірінші тұрмайды", async ({ page }) => {
  await open(page, "tests");
  const first = await page.locator('[id^="modt"] .opts').evaluateAll((g) => g.map((x) => x.querySelector("button").dataset.o));
  expect(first.length).toBeGreaterThanOrEqual(64);
  const right0 = first.filter((o) => o === "0").length; // мазмұнда дұрыс жауап — 0-индекс
  expect(right0).toBeLessThan(first.length * 0.7);
});

test("тек қазақша сабақ EN/RU тілінде жартылай аударылмайды, ескертуі шығады", async ({ page }) => {
  await open(page, "prefs");
  await page.locator("#lang").selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await open(page, "lesson-17");
  await expect(page.locator("#view .note").first()).toContainText("only in Kazakh");
  await expect(page.locator("#view h1")).toHaveText("Фоторезистор және автоматты жарықтандыру");
});

test("қорытынды тест: 20 сұрақ, 12-ден төмен XP бермейді, нәтиже сақталады", async ({ page }) => {
  expect(FINAL.length).toBe(20);
  for (const q of FINAL) expect(q.o.filter((o) => o[1]).length, q.q).toBe(1);
  await open(page, "tests");
  await answer(page, "#finalT", FINAL, (q) => (FINAL.indexOf(q) < 11 ? right(q) : wrong(q)));
  await expect(page.locator("#finalT")).toContainText("Нәтиже: 11 / 20");
  expect(await hasXp(page, "final")).toBe(false);
  await page.locator("#finalT [data-reset]").click();
  await answer(page, "#finalT", FINAL, right);
  expect(await hasXp(page, "final")).toBe(true);
});

test("жоба 31 → 34-сабақтар арқылы өтеді: паспорт, пиндер, журнал, қорғау, портфолио", async ({ page }) => {
  await open(page, "lesson-31");
  await ACT[31](page);
  await page.goto(`${APP}#lesson-32`);
  await expect(page.locator("#ia [data-r]")).toHaveCount(2); // паспорттағы екі бөлшек: PIR, LED
  await page.locator('#ia [data-r="pir.OUT"]').selectOption("2");
  await page.locator('#ia [data-r="led.анод"]').selectOption("9");
  await page.locator("#ia [data-chk]").click();
  expect(await hasXp(page, "l32-ia")).toBe(true);
  await page.goto(`${APP}#lesson-33`);
  await ACT[33](page);
  await page.goto(`${APP}#lesson-34`);
  await expect(page.locator('#ia [data-f="d1"]')).toHaveValue(/қолмен өшіреді/);
  await expect(page.locator('#ia [data-f="d4"]')).toHaveValue("3 сынақ жасадым, 2 өтті.");
  await page.goto(`${APP}#portfolio`);
  for (const t of ["Дәліз шамы", "PIR сенсоры OUT → 2", "Сынақтар: 3, өткені 2"]) await expect(page.locator("#view")).toContainText(t);
});

test("сертификат тек 34 сабақтан кейін ашылады", async ({ page }) => {
  await open(page, "cert");
  await expect(page.locator(".cert")).toHaveCount(0);
  await page.evaluate(() => { // барлық сабақты аяқталған күйге келтіру
    const S = JSON.parse(localStorage.getItem("smartlab.v1") || "null") || { v: 1, xp: {}, act: {}, quiz: {}, refl: {}, sk: [], hist: [], ch: {}, lang: "kk", theme: "auto" };
    S.name = "Тест Оқушы"; const t = Date.now();
    for (const k of ["classify", "ipo", "quiz", "refl"]) S.xp["l1-" + k] = { p: 1, t, label: "" };
    for (let n = 2; n <= 34; n++) for (const k of ["ia", "quiz", "refl"]) S.xp[`l${n}-${k}`] = { p: 1, t, label: "" };
    localStorage.setItem("smartlab.v1", JSON.stringify(S));
  });
  await page.reload();
  await expect(page.locator(".cert .nm")).toHaveText("Тест Оқушы");
  await page.goto(`${APP}#dashboard`);
  await expect(page.locator("#view")).toContainText("34 / 34");
  await page.goto(`${APP}#achievements`);
  await expect(page.locator("#view")).toContainText("Қорытынды жоба авторы");
});

test("диагностикалық тест XP бермейді", async ({ page }) => {
  await open(page, "tests");
  for (let i = 0; i < 6; i++) await page.locator(`#diag [data-q="${i}"][data-o="0"]`).click();
  await expect(page.locator("#diag")).toContainText("Нәтиже: 6 / 6");
  expect(await xpOf(page)).toBe(0);
  expect((await state(page)).diag.sc).toBe(6);
});
