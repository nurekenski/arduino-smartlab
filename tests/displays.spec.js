// 5–8-модуль бөлшектері: LCD, OLED, 7-сегмент, қадамдық мотор, реле, топырақ сенсоры, график.
const { test, expect, open, slide, openLab, run, importCircuit, ledB, errs, sketch } = require("./helpers");

const sim = (page, k) => page.evaluate((k) => { const v = Object.values(window.__SL.SIM[k])[0]; return v ? JSON.parse(JSON.stringify(v)) : null; }, k);
const rows = async (page) => (await sim(page, "lcd"))?.rows.map((r) => r.slice(0, 16).map((c) => String.fromCharCode(c)).join("").trimEnd());
const edit = async (page, f, code) => { const c = await page.evaluate(() => JSON.parse(JSON.stringify(window.__SL.C()))); f(c); await importCircuit(page, c, code); };
const code = (page) => page.locator("#code").inputValue();
async function pick(page, t, sel = "rect") {
  const r = await page.evaluate(([t, sel]) => { const id = window.__SL.C().parts.find((p) => p.t === t).id; const { x, y, width, height } = document.querySelector(`[data-part="${id}"] ${sel}`).getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; }, [t, sel]);
  await page.mouse.click(r.x, r.y);
}
const pixel = (page, x, y) => page.evaluate(([x, y]) => Object.values(window.__SL.SIM.oled)[0].b[y * 128 + x], [x, y]);

test("LCD: мәтін, меңзер, «990» қатесі және бос орынмен түзету", async ({ page }) => {
  await openLab(page, "lcd");
  const L = (body) => `#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup() {\n  lcd.init();\n  lcd.backlight();\n${body}\n}\nvoid loop() {\n  delay(100);\n}`;
  await run(page, L("  lcd.setCursor(4, 0);\n  lcd.print(\"SMARTLAB\");\n  lcd.setCursor(0, 1);\n  lcd.print(100);\n  lcd.setCursor(0, 1);\n  lcd.print(99);"));
  await expect.poll(() => rows(page)).toEqual(["    SMARTLAB", "990"]);
  await page.locator("#stopB").click();
  await run(page, L("  float t = 24.5;\n  lcd.print(100);\n  lcd.setCursor(0, 0);\n  lcd.print(99);\n  lcd.print(\" \");\n  lcd.setCursor(0, 1);\n  lcd.print(t);\n  lcd.print(t, 1);"));
  await expect.poll(() => rows(page)).toEqual(["99", "24.5024.5"]);
  await page.locator("#stopB").click();
  await run(page, L("  lcd.print(\"Сәлем\");"));
  await expect(errs(page)).toContainText("кириллица");
});

test("LCD: қате мекенжай мен ауысқан SDA/SCL түсіндіріледі", async ({ page }) => {
  await openLab(page, "lcd");
  const src = await code(page);
  await run(page, src.replace("0x27", "0x3F"));
  await expect(errs(page)).toContainText("0x3F");
  await page.locator("#stopB").click();
  await edit(page, (c) => { const a = c.wires.find((w) => w.a.p === "A4"), b = c.wires.find((w) => w.a.p === "A5"); a.a.p = "A5"; b.a.p = "A4"; }, src);
  await run(page);
  await expect(errs(page)).toContainText("SDA мен SCL ауысып кеткен");
  await page.locator("#valB").click();
  await expect(errs(page)).toContainText("SDA аяғы A4 пиніне");
});

test("OLED: сурет display() шақырылғанша шықпайды, координаталар дұрыс", async ({ page }) => {
  await openLab(page, "oled");
  const O = (end) => `#include <Adafruit_SSD1306.h>\nAdafruit_SSD1306 oled(128, 64, &Wire, -1);\nvoid setup() {\n  Serial.begin(9600);\n  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  oled.clearDisplay();\n  oled.drawPixel(12, 3, SSD1306_WHITE);\n  oled.drawRect(20, 10, 30, 5, SSD1306_WHITE);\n  oled.drawLine(0, 63, 127, 63, SSD1306_WHITE);\n${end}\n  Serial.println("ok");\n}\nvoid loop() {\n  delay(100);\n}`;
  await run(page, O(""));
  await expect(page.locator("#serial")).toContainText("ok");
  expect((await sim(page, "oled")).d).toBe("");
  await page.locator("#stopB").click();
  await run(page, O("  oled.display();"));
  await expect.poll(async () => (await sim(page, "oled"))?.d.length > 0).toBe(true);
  for (const [x, y, v] of [[12, 3, 1], [3, 12, 0], [20, 10, 1], [49, 14, 1], [50, 14, 0], [30, 12, 0], [127, 63, 1]]) expect(await pixel(page, x, y), `(${x}, ${y})`).toBe(v);
});

test("7-сегмент: 0–9 цифрлары кестеге сай, резисторсыз ескерту", async ({ page }) => {
  await openLab(page, "seg");
  await run(page, (await code(page)).replace("delay(1000)", "delay(150)"));
  const want = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"], seen = {};
  await expect.poll(async () => {
    const r = await page.evaluate(() => ({ s: [...document.querySelectorAll("#world [data-seg]")].filter((e) => e.dataset.on === "1").map((e) => e.dataset.seg).sort().join(""), n: document.querySelector("#serial").textContent.trim().split("\n").pop() }));
    const n = +r.n.split(" ")[1]; if (r.s === want[n]) seen[n] = 1;
    return Object.keys(seen).length;
  }, { intervals: [40], timeout: 15000 }).toBe(10);
  await page.locator("#stopB").click();
  await edit(page, (c) => { const g = c.parts.find((p) => p.t === "seg"); c.parts = c.parts.filter((p) => p.t !== "res"); for (let i = 0; i < 7; i++) c.wires.push({ id: "x" + i, a: { c: g.id, p: "abcdefg"[i] }, b: { c: "p2", p: "j" + (12 + i) }, col: "#111827", pts: [] }); }, await code(page));
  await page.locator("#valB").click();
  await expect(errs(page)).toContainText("резистор жоқ");
});

const S26 = (pins, rpm, steps) => `#include <Stepper.h>\nStepper motor(2048, ${pins});\nvoid setup() {\n  Serial.begin(9600);\n  motor.setSpeed(${rpm});\n  motor.step(${steps});\n  Serial.println("done");\n}\nvoid loop() {\n  delay(100);\n}`;
const angle = async (page) => ((await sim(page, "stp"))?.pos || 0) / 4096 * 360;
test("қадамдық мотор: 512 қадам = 90°, кері бағыт, уақыты жылдамдыққа сай", async ({ page }) => {
  await openLab(page, "step");
  const t0 = Date.now();
  await run(page, S26("8, 10, 9, 11", 14, 512));
  await expect(page.locator("#serial")).toContainText("done", { timeout: 8000 });
  expect(Math.abs(await angle(page) - 90)).toBeLessThan(0.5);
  expect(Date.now() - t0).toBeGreaterThan(1000); // 14 айн/мин: ширек айналым ≈ 1,07 с
  await page.locator("#stopB").click();
  await run(page, S26("8, 10, 9, 11", 14, -256));
  await expect(page.locator("#serial")).toContainText("done\ndone", { timeout: 8000 });
  expect(Math.abs(await angle(page) + 45)).toBeLessThan(0.5);
});

for (const [name, pins, rpm, msg] of [["пин реті қате", "8, 9, 10, 11", 14, "қате ретпен"], ["тым жылдам", "8, 10, 9, 11", 60, "жылдамдық тым жоғары"]])
  test(`қадамдық мотор бұрылмайды: ${name}`, async ({ page }) => {
    await openLab(page, "step");
    await run(page, S26(pins, rpm, 512));
    await expect(page.locator("#serial")).toContainText("done", { timeout: 8000 });
    await expect(errs(page)).toContainText(msg);
    expect(Math.abs(await angle(page))).toBeLessThan(1);
  });

test("қадамдық мотор digitalWrite арқылы да айналады", async ({ page }) => {
  await openLab(page, "step");
  await run(page, `const int P[4] = {8, 9, 10, 11};\nvoid setup() {\n  Serial.begin(9600);\n  for (int i = 0; i < 4; i++) {\n    pinMode(P[i], OUTPUT);\n  }\n  for (int k = 0; k < 40; k++) {\n    for (int i = 0; i < 4; i++) {\n      digitalWrite(P[i], i == k % 4 ? HIGH : LOW);\n    }\n    delay(5);\n  }\n  Serial.println("done");\n}\nvoid loop() {\n  delay(100);\n}`);
  await expect(page.locator("#serial")).toContainText("done");
  expect((await sim(page, "stp")).pos).toBe(78); // 39 ауысу × 2 жарты қадам
});

test("реле: IN = HIGH болса NO тізбегі, LOW болса NC тізбегі жанады", async ({ page }) => {
  await openLab(page);
  const w = (id, a, b) => { const e = (s) => ({ c: s.split(".")[0], p: s.split(".")[1] }); return { id, a: e(a), b: e(b), col: "#16A34A", pts: [] }; };
  const led = (id, x) => ({ id, t: "led", x, y: 60, r: 0, label: id, props: { color: "red" } }), res = (id, x) => ({ id, t: "res", x, y: 120, r: 0, label: id, props: { ohm: 220 } });
  const c = { parts: [{ id: "p1", t: "uno", x: 40, y: 260, r: 0, label: "U1" }, { id: "k", t: "relay", x: 420, y: 220, r: 0, label: "K1", props: {} }, led("a", 420), led("b", 520), res("ra", 600), res("rb", 700)], seq: 6,
    wires: [["p1.5V", "k.VCC"], ["p1.GND1", "k.GND"], ["p1.D7", "k.IN"], ["p1.5V", "k.COM"], ["k.NO", "ra.1"], ["ra.2", "a.A"], ["a.K", "p1.GND2"], ["k.NC", "rb.1"], ["rb.2", "b.A"], ["b.K", "p1.GND3"]].map(([a, b], i) => w("w" + i, a, b)) };
  const src = (v) => `void setup() {\n  pinMode(7, OUTPUT);\n  digitalWrite(7, ${v});\n}\nvoid loop() {\n  delay(100);\n}`;
  await importCircuit(page, c);
  await page.locator("#valB").click();
  await expect(errs(page)).toHaveText("Схемада қате табылмады.");
  for (const [v, want] of [["HIGH", "1,0"], ["LOW", "0,1"]]) {
    await run(page, src(v));
    await expect.poll(async () => [await ledB(page, "a"), await ledB(page, "b")].join()).toBe(want);
    await page.locator("#stopB").click();
  }
});

test("топырақ сенсоры: қуат пиннен, ылғал артса мән артады, үш күй шамдары", async ({ page }) => {
  await openLab(page, "green");
  const src = await code(page);
  await run(page);
  await pick(page, "soil");
  const last = () => page.locator("#serial").evaluate((e) => e.textContent.trim().split("\n").pop());
  for (const [m, t] of [[20, "DRY -> pump ON"], [50, "OK"], [90, "TOO WET"]]) {
    await slide(page.locator('[data-sen="moist"]'), m);
    await expect.poll(last).toBe(`Moisture: ${Math.round(1023 * 0.86 * m / 100)}  ` + (m === 90 ? "TOO WET -> pump OFF" : t));
  }
  await page.locator("#stopB").click();
  await run(page, src.replace("  pinMode(SENSOR_POWER, OUTPUT);\n", ""));
  await expect.poll(last).toContain("DRY"); // қуатсыз сенсор сенімді мән бермейді
});

test("шлагбаум: көлік жақындаса ашылады, кеткен соң 2 секундтан кейін жабылады", async ({ page }) => {
  await openLab(page, "gate");
  await run(page);
  const a = () => page.evaluate(() => Object.values(window.__SL.evalCircuit().servo)[0].a);
  await expect.poll(a).toBe(0);
  await pick(page, "sonar");
  await slide(page.locator('[data-sen="dist"]'), 20);
  await expect.poll(a).toBe(90);
  await slide(page.locator('[data-sen="dist"]'), 150);
  await page.waitForTimeout(1200);
  expect(await a()).toBe(90);
  await expect.poll(a, { timeout: 4000 }).toBe(0);
});

test("ақылды үй: шам қараңғыда, дабыл күзет режимінде", async ({ page }) => {
  await openLab(page, "home");
  const src = await code(page);
  const led = await page.evaluate(() => window.__SL.C().parts.find((p) => p.t === "led").id);
  const buz = () => page.evaluate(() => Object.values(window.__SL.evalCircuit().buz)[0]);
  await run(page);
  await pick(page, "ldr", "circle"); await slide(page.locator('[data-sen="lux"]'), 0);
  await pick(page, "pir", ".press");
  await expect.poll(() => ledB(page, led)).toBe(1);
  expect(await buz()).toBe(0);
  await page.locator("#stopB").click();
  await run(page, src.replace("bool home = true;", "bool home = false;"));
  await pick(page, "pir", ".press");
  await expect.poll(buz).toBe(1000);
});

test("автотұрақ: екі сенсор бөлек оқылады, LCD бос орынды санайды", async ({ page }) => {
  await openLab(page, "park");
  await run(page);
  await expect.poll(async () => (await rows(page))?.[1]).toBe("Bos oryn: 2");
  await pick(page, "sonar");
  await slide(page.locator('[data-sen="dist"]'), 12);
  await expect.poll(async () => (await rows(page))?.[1]).toBe("Bos oryn: 1");
});

test("Serial графигі сан бағандарын салады", async ({ page }) => {
  await openLab(page, "bench");
  await page.locator("#pltB").click();
  await expect(page.locator("#plt")).toContainText("сандар керек");
  await run(page, sketch('  Serial.print(5);\n  Serial.print("\\t");\n  Serial.println(9);\n  delay(60);'));
  await expect(page.locator("#plt polyline")).toHaveCount(2);
});

test("екі өлшемді массив, бастапқы мәнсіз массив, бүтін функция", async ({ page }) => {
  await openLab(page);
  await run(page, "const byte T[3][2] = {{1,2},{3,4},{5,6}};\nint cnt[4];\nint half(int a) {\n  return a * 0.5;\n}\nvoid setup() {\n  Serial.begin(9600);\n  cnt[2] = cnt[2] + 7;\n  Serial.println(T[2][0]);\n  Serial.println(cnt[2]);\n  Serial.println(cnt[0]);\n  Serial.println(half(7));\n}\nvoid loop() {\n  delay(1000);\n}");
  await expect(page.locator("#serial")).toHaveText("5\n7\n0\n3\n");
});

test("компоненттер кітапханасы: әр «Зертханада көру» батырмасы дұрыс ашылады", async ({ page }) => {
  await open(page, "components");
  const n = await page.locator("#view [data-ex]").count();
  expect(n).toBeGreaterThanOrEqual(13);
  for (let i = 0; i < n; i++) {
    await open(page, "components");
    await page.locator("#view [data-ex]").nth(i).click();
    await expect(page.locator("#runB")).toBeVisible();
    expect((await code(page)).length).toBeGreaterThan(60);
  }
});
