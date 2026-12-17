const fs = require("fs");
const path = require("path");
const { test, expect, hasXp, openLab, run, errs, sketch, ROOT } = require("./helpers");

const out = (page) => page.locator("#serial");
// Бір рет орындалатын код: setup() ішінде есептеп, Serial-ға шығару
const once = (body) => sketch("  delay(1000);", body);

test("барлық код мысалы стендте қатесіз іске қосылады", async ({ page }) => {
  test.setTimeout(180_000);
  await openLab(page, "bench");
  const keys = (await page.locator("#exSel option").evaluateAll((o) => o.map((x) => x.value))).filter((k) => k !== "buggy");
  expect(keys.length).toBeGreaterThanOrEqual(35);
  for (const k of keys) {
    await page.locator("#exSel").selectOption(k);
    await page.locator("#loadEx").click();
    await run(page);
    await page.waitForTimeout(700);
    await expect(page.locator("#simst"), k).toContainText("Симуляция жүріп жатыр");
    await expect(page.locator("#errs > div:not(.wn)"), k).toHaveCount(0);
    await page.locator("#stopB").click();
  }
});

test("қатесі бар код ұсталады, түзетілсе іске қосылады", async ({ page }) => {
  await openLab(page, "bench");
  await page.locator("#exSel").selectOption("buggy");
  await page.locator("#loadEx").click();
  await run(page);
  await expect(errs(page)).toContainText("3-жол");
  await expect(page.locator("#simst")).toHaveText("Тоқтатылған");
  const code = await page.locator("#code").inputValue();
  await run(page, code.replace("OUTPUT)", "OUTPUT);"));
  await expect(errs(page)).toContainText("«delai» анықталмаған");
  await run(page, code.replace("OUTPUT)", "OUTPUT);").replace("delai", "delay"));
  await expect.poll(() => hasXp(page, "debug-hero"), { timeout: 8000 }).toBe(true);
});

test("бүтін бөлу мен типтер C тіліндегідей", async ({ page }) => {
  await openLab(page);
  await run(page, once(`  int a = 7 / 2;
  Serial.println(a);
  a = 9 / 4;
  Serial.println(a);
  float f = 2.5;
  Serial.println(f);
  Serial.println(map(512, 0, 1023, 0, 255));
  Serial.println(constrain(300, 0, 255));`));
  await expect(out(page)).toHaveText("3\n2\n2.50\n127\n255\n");
});

test("Serial.print(float) екі таңба шығарады, int — бүтін", async ({ page }) => {
  await openLab(page);
  await run(page, once(`  float t = 25.0;
  int n = 25;
  Serial.println(t);
  Serial.println(n);
  Serial.println(t, 1);
  Serial.println(n * 5.0 / 10);
  Serial.println(t > 20);
  Serial.println("t = 2.5");`));
  await expect(out(page)).toContainText("t = 2.5");
  const v = (await out(page).textContent()).split("\n");
  expect(v.slice(0, 4)).toEqual(["25.00", "25", "25.0", "12.50"]);
  expect(v[5]).toBe("t = 2.5");
});

test("for, while, массив, функция", async ({ page }) => {
  await openLab(page);
  await run(page, `int nums[] = {3, 5, 8};
int sum(int a, int b) {
  return a + b;
}
void setup() {
  Serial.begin(9600);
  int total = 0;
  for (int i = 0; i < 3; i++) {
    total = sum(total, nums[i]);
  }
  Serial.println(total);
  int k = 3;
  while (k > 0) {
    Serial.print(k);
    k--;
  }
  Serial.println("");
}
void loop() {
  delay(1000);
}`);
  await expect(out(page)).toHaveText("16\n321\n");
});

for (const [name, code, msg] of [
  ["setup() жоқ", "void loop() {\n}", "setup() функциясы табылмады"],
  ["жоқ пин", once("  pinMode(25, OUTPUT);"), "«25» деген пин"],
  ["қолдау жоқ кітапхана", "#include <LiquidCrystal.h>\nvoid setup() {\n}\nvoid loop() {\n}", "#include <LiquidCrystal.h>"],
  ["delay() жоқ шексіз цикл", once("  while (true) {\n    int x = 1;\n  }"), "шексіз айналып"],
  ["жабылмаған жақша", "void setup() {\nvoid loop() {\n}", "жақшасының саны"],
])
  test(`қате түсіндіріледі: ${name}`, async ({ page }) => {
    await openLab(page);
    await run(page, code);
    await expect(errs(page)).toContainText(msg);
    await expect(page.locator("#simst")).toHaveText("Тоқтатылған");
  });

test("ескертулер: Serial.begin жоқ, OUTPUT емес пин, ШИМ емес пин", async ({ page }) => {
  await openLab(page);
  await run(page, "void setup() {\n  digitalWrite(9, HIGH);\n  analogWrite(8, 100);\n  Serial.println(1);\n}\nvoid loop() {\n  delay(100);\n}");
  await expect(errs(page)).toContainText("OUTPUT ретінде бапталмаған");
  await expect(errs(page)).toContainText("ШИМ (PWM) қолдамайды");
  await expect(errs(page)).toContainText("Serial.begin(9600) шақырылмаған");
  await expect(out(page)).toHaveText("");
});

test("1-тапсырма: 200 мс жыпылықтау орындалды деп есептеледі", async ({ page }) => {
  await openLab(page);
  await run(page, "void setup() {\n  pinMode(13, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(200);\n  digitalWrite(13, LOW);\n  delay(200);\n}");
  await expect.poll(() => hasXp(page, "ch-c1"), { timeout: 8000 }).toBe(true);
});

test("Tinkercad скетчтері: интерпретаторға сай (22, 23 — басқа LCD кітапханасы, 26 — жоқ)", async ({ page }) => {
  await openLab(page);
  const dir = path.join(ROOT, "tinkercad", "sketches");
  for (let n = 1; n <= 34; n++) {
    if ([22, 23, 26].includes(n)) continue;
    const src = fs.readFileSync(path.join(dir, `lesson_${String(n).padStart(2, "0")}.ino`), "utf8");
    const r = await page.evaluate((s) => { const l = window.__SL.lint(s); if (l.length) return l[0][1]; try { new Function(window.__SL.transpile(s)); return "ok"; } catch (e) { return e.message; } }, src);
    expect(r, `lesson_${n}.ino`).toBe("ok");
  }
});
