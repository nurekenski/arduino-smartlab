// 4-модуль сенсорлары: фоторезистор, DHT22, HC-SR04, PIR және кернеу бөлгіш моделі.
const fs = require("fs");
const path = require("path");
const { test, expect, open, slide, openLab, run, importCircuit, ledB, errs, sketch, ROOT } = require("./helpers");

const id = (page, t) => page.evaluate((t) => window.__SL.C().parts.find((p) => p.t === t).id, t);
const clear = (page) => page.locator("#clrS").click();
const last = (page) => page.locator("#serial").evaluate((e) => e.textContent.trim().split("\n").pop());
const ready = async (page, preset) => { await openLab(page, preset); await page.locator("#stopB").isDisabled(); };
async function pick(page, t) { // симуляция жүріп тұрғанда бөлшекті таңдау
  const r = await page.evaluate((i) => { const { x, y, width, height } = document.querySelector(`[data-part="${i}"] rect, [data-part="${i}"] circle`).getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; }, await id(page, t));
  await page.mouse.click(r.x, r.y);
}
const set = (page, k, v) => slide(page.locator(`[data-sen="${k}"]`), v);
const removeWire = (page, part, pin) => page.evaluate(([t, pin]) => { // сымды экспорт мәтіні арқылы жоямыз
  const c = JSON.parse(JSON.stringify(window.__SL.C())), hole = { D: "i19", TRIG: "i19", ECHO: "h20", OUT: "i19", VCC: "j18" }[pin];
  c.wires = c.wires.filter((w) => w.b.p !== hole && w.a.p !== hole); return c;
}, [part, pin]);

for (const k of ["button", "ldr", "dht", "sonar", "pir", "lcd", "oled", "seg", "step", "home", "park", "green"])
  test(`схема үлгісі қатесіз және дайын кодымен іске қосылады: ${k}`, async ({ page }) => {
    await openLab(page, k);
    await page.locator("#valB").click();
    await expect(errs(page)).toHaveText("Схемада қате табылмады.");
    await run(page);
    await page.waitForTimeout(2600); // 2 с-тан кейін «қолданылмаған пин» тексерісі жүреді
    await expect(page.locator("#errs > div")).toHaveCount(0);
    await expect(page.locator("#simst")).toContainText("Симуляция жүріп жатыр");
  });

test("батырма: сыртқы тартқыш резистор LOW ұстайды, басса HIGH", async ({ page }) => {
  await openLab(page, "button");
  await run(page);
  await expect.poll(() => last(page)).toBe("0");
  expect(await page.locator("#serial").textContent()).not.toContain("1");
  const r = await page.evaluate(() => { const { x, y, width, height } = document.querySelector("#world .press").getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; });
  await page.mouse.move(r.x, r.y); await page.mouse.down();
  await expect.poll(() => last(page)).toBe("1");
  await page.mouse.up();
  await expect.poll(() => last(page)).toBe("0");
});

test("фоторезистор: мән GL5528 формуласына сай, шам қараңғыда жанады", async ({ page }) => {
  await openLab(page, "ldr");
  await run(page);
  await pick(page, "ldr");
  const led = await id(page, "led");
  for (const [lux, lg] of [[1, 0], [10, 100], [100, 200], [1000, 300]]) {
    await set(page, "lux", lg);
    const R = 15000 * Math.pow(10 / lux, 0.7), want = Math.round((1023 * 10000) / (R + 10000));
    await expect.poll(() => last(page), { message: `${lux} лк` }).toContain(`Light: ${want} `);
    await expect.poll(() => ledB(page, led)).toBe(want < 300 ? 1 : 0);
  }
});

test("кернеу бөлгіш Кирхгоф заңы бойынша есептеледі; резисторсыз фоторезистор 1023 береді", async ({ page }) => {
  const U = { id: "p1", t: "uno", x: 40, y: 260, r: 0, label: "U1" };
  const res = (i, y, ohm) => ({ id: "r" + i, t: "res", x: 400, y, r: 0, label: "R" + i, props: { ohm } });
  const wires = (...l) => l.map(([a, b], i) => { const e = (s) => ({ c: s.split(".")[0], p: s.split(".")[1] }); return { id: "w" + i, a: e(a), b: e(b), col: "#16A34A", pts: [] }; });
  const code = sketch("  Serial.println(analogRead(A0));\n  delay(50);");
  await openLab(page);
  // 5V – 1 кОм – A0 – (2,2 кОм || 4,7 кОм) – GND
  await importCircuit(page, { parts: [U, res(1, 100, 1000), res(2, 140, 2200), res(3, 180, 4700)], wires: wires(["p1.5V", "r1.1"], ["r1.2", "p1.A0"], ["p1.A0", "r2.1"], ["r2.2", "p1.GND1"], ["r2.1", "r3.1"], ["r3.2", "p1.GND2"]), seq: 4 }, code);
  await run(page);
  const p = (2200 * 4700) / 6900;
  await expect.poll(() => last(page)).toBe(String(Math.round((1023 * p) / (p + 1000))));
  await page.locator("#stopB").click();
  const ldr = { id: "f1", t: "ldr", x: 400, y: 100, r: 0, label: "F1", props: { lux: 1 } };
  await importCircuit(page, { parts: [U, ldr], wires: wires(["p1.5V", "f1.1"], ["f1.2", "p1.A0"]), seq: 2 }, code);
  await page.locator("#valB").click();
  await expect(errs(page)).toContainText("бөлгіштің екінші резисторы");
  await clear(page);
  await run(page);
  await expect.poll(() => last(page)).toBe("1023");
});

test("DHT22: мәндер, дабыл шарты, 2 секундтық жаңару", async ({ page }) => {
  await openLab(page, "dht");
  // Код секундына 10 рет сұраса да, сенсор 2 с-тан бұрын жаңармайды
  await run(page, (await page.locator("#code").inputValue()).replace("delay(2000)", "delay(100)"));
  await expect.poll(() => last(page)).toBe("T = 24.00 C   H = 45.00 %");
  await pick(page, "dht");
  await set(page, "temp", 30.5);
  await page.waitForTimeout(500);
  expect(await last(page)).toContain("24.00");
  await expect.poll(() => last(page), { timeout: 6000 }).toBe("T = 30.50 C   H = 45.00 %");
  expect(await page.evaluate(() => window.__SL.SIM.val[13])).toBe(1);
  await set(page, "temp", 24); await set(page, "hum", 80);
  await expect.poll(() => last(page), { timeout: 6000 }).toBe("T = 24.00 C   H = 80.00 %");
  expect(await page.evaluate(() => window.__SL.SIM.val[13])).toBe(1);
});

test("DHT22: DATA сымы үзілсе nan, begin() ұмытылса ескерту", async ({ page }) => {
  await openLab(page, "dht");
  const code = await page.locator("#code").inputValue();
  await run(page, code.replace("  dht.begin();\n", ""));
  await expect(errs(page)).toContainText("dht.begin() шақырылмаған");
  await page.locator("#stopB").click();
  await importCircuit(page, await removeWire(page, "dht", "D"), code);
  await run(page);
  await expect.poll(() => last(page)).toContain("Sensor qatesi");
  await expect(errs(page)).toContainText("DATA аяғы қосылмаған");
});

test("HC-SR04: қашықтық 2–400 см, қысқа TRIG импульсі ұсталады", async ({ page }) => {
  await openLab(page, "sonar");
  const code = await page.locator("#code").inputValue();
  await run(page);
  await pick(page, "sonar");
  for (const d of [2, 35, 400]) {
    await set(page, "dist", d);
    await expect.poll(async () => Math.abs(parseFloat((await last(page)).split(":")[1]) - d) < 0.05, { message: `${d} см` }).toBe(true);
  }
  await page.locator("#stopB").click();
  await run(page, code.replace("delayMicroseconds(10)", "delayMicroseconds(5)"));
  await expect(errs(page)).toContainText("тым қысқа (5 мкс)");
  await page.locator("#stopB").click();
  await importCircuit(page, await removeWire(page, "sonar", "VCC"), code);
  await run(page);
  await expect(errs(page)).toContainText("қуаты");
});

test("PIR: қозғалыс бір рет саналады, сигнал ұстау уақытынан кейін сөнеді", async ({ page }) => {
  await openLab(page, "pir");
  await run(page);
  const ser = page.locator("#serial");
  const out = async () => page.evaluate((i) => window.__SL.evalCircuit().pir[i], await id(page, "pir"));
  const dome = () => page.evaluate(() => { const { x, y, width, height } = document.querySelector("#world .press").getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; });
  expect(await out()).toBe(false);
  let r = await dome();
  await page.mouse.click(r.x, r.y);
  await expect(ser).toContainText("Count: 1");
  await page.waitForTimeout(1500);
  expect(await out()).toBe(true); // ұстау уақыты — 3 с
  expect(await ser.textContent()).not.toContain("Count: 2");
  await expect(ser).toContainText("No motion", { timeout: 4000 });
  expect(await out()).toBe(false);
  r = await dome();
  await page.mouse.click(r.x, r.y);
  await expect(ser).toContainText("Count: 2");
});

test("тартқыш резисторлы батырма басулы тұрғанда көрші LED сөніп қалмайды", async ({ page }) => {
  // Бұрынғы модель резистор арқылы 5V пен GND-ні біріктіріп, LED-ті сөндіретін
  await openLab(page, "ldr");
  const c = await page.evaluate(() => { const c = JSON.parse(JSON.stringify(window.__SL.C())); c.parts = c.parts.filter((p) => p.t !== "ldr"); return c; });
  c.wires = c.wires.filter((w) => w.a.p !== "A0" && w.a.p !== "j18");
  c.wires.push({ id: "w90", a: { c: "p2", p: "j20" }, b: { c: "p2", p: "bp20" }, col: "#DC2626", pts: [] });
  c.wires.push({ id: "w91", a: { c: "p2", p: "tn30" }, b: { c: "p2", p: "bn30" }, col: "#111827", pts: [] }); // екі GND рельсі ортақ
  await importCircuit(page, c, "void setup() {\n  pinMode(9, OUTPUT);\n  digitalWrite(9, HIGH);\n}\nvoid loop() {\n  delay(100);\n}");
  await run(page);
  await expect.poll(async () => ledB(page, await id(page, "led"))).toBe(1);
});

test("сабақтағы «Зертханада ашу» тиісті схема мен кодты ашады, ↶ алдыңғысын қайтарады", async ({ page }) => {
  await openLab(page, "servo");
  await open(page, "lesson-19");
  await page.locator('[data-act="openEx"]').click();
  await expect(page.locator("#code")).toHaveValue(/HC-SR04/);
  expect(await page.evaluate(() => window.__SL.C().parts.map((p) => p.t))).toEqual(["uno", "bb", "sonar"]);
  await page.locator("#undoB").click();
  expect(await page.evaluate(() => window.__SL.C().parts.map((p) => p.t))).toEqual(["uno", "servo"]);
});

test("Сабақ кодтары Tinkercad скетчтерімен бірдей жұмыс істейді", async ({ page }) => {
  await open(page, "lab");
  const norm = (s) => s.replace(/\/\/.*$/gm, "").replace(/\s+/g, "");
  for (const [n, k] of [[15, "btn15"], [17, "ldr17"], [19, "sonar19"], [20, "pir20"], [24, "seg24"], [25, "servo25"], [27, "gate27"], [30, "green30"], [33, "proj33"]]) {
    await page.locator("#exSel").selectOption(k);
    await page.locator("#loadEx").click();
    expect(norm(await page.locator("#code").inputValue()), `${n}-сабақ`).toBe(norm(fs.readFileSync(path.join(ROOT, `tinkercad/sketches/lesson_${n}.ino`), "utf8")));
  }
});
