const { test, expect, state, hasXp, slide, openLab, run, importCircuit, ledB, errs, sketch } = require("./helpers");

const ON9 = "void setup() {\n  pinMode(9, OUTPUT);\n  digitalWrite(9, HIGH);\n}\nvoid loop() {\n  delay(100);\n}";
const UNO = { id: "p1", t: "uno", x: 40, y: 260, r: 0, label: "U1" };
const LED = { id: "p2", t: "led", x: 460, y: 200, r: 0, label: "D1", props: { color: "red" } };
const RES = { id: "p3", t: "res", x: 400, y: 120, r: 0, label: "R1", props: { ohm: 220 } };
const w = (id, a, b) => { const e = (s) => ({ c: s.split(".")[0], p: s.split(".")[1] }); return { id, a: e(a), b: e(b), col: "#16A34A", pts: [] }; };
const circ = (parts, ...wires) => ({ parts, wires: wires.map(([a, b], i) => w("w" + (i + 1), a, b)), seq: parts.length });

const GOOD = circ([UNO, LED, RES], ["p1.D9", "p3.1"], ["p3.2", "p2.A"], ["p2.K", "p1.GND1"]);
const check = async (page, c) => { await importCircuit(page, c); await page.locator("#valB").click(); return errs(page); };

test("LED тек тұйық тізбекте жанады", async ({ page }) => {
  await openLab(page);
  await importCircuit(page, GOOD, ON9);
  expect(await ledB(page, "p2")).toBe(0); // іске қосылмай тұрып
  await run(page);
  await expect.poll(() => ledB(page, "p2")).toBe(1);
  await expect.poll(() => hasXp(page, "first-circuit")).toBe(true);
  await page.locator("#stopB").click();
  expect(await ledB(page, "p2")).toBe(0);
  await importCircuit(page, circ([UNO, LED, RES], ["p1.D9", "p3.1"], ["p3.2", "p2.A"]), ON9); // GND сымы жоқ
  await run(page);
  await page.waitForTimeout(300);
  expect(await ledB(page, "p2")).toBe(0);
});

test("стендте батырманы басқанда LED жанады, жібергенде сөнеді", async ({ page }) => {
  await openLab(page, "bench");
  await run(page, "void setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(9, OUTPUT);\n}\nvoid loop() {\n  if (digitalRead(2) == LOW) {\n    digitalWrite(9, HIGH);\n  } else {\n    digitalWrite(9, LOW);\n  }\n}");
  const red = await page.evaluate(() => window.__SL.C().parts.find((p) => p.label === "D1").id);
  const btn = await page.evaluate(() => window.__SL.C().parts.find((p) => p.t === "btn").id);
  expect(await ledB(page, red)).toBe(0);
  // Батырма әр кадрда қайта сызылады, сондықтан орнын бір evaluate ішінде өлшейміз
  const box = await page.evaluate((id) => { const { x, y, width, height } = document.querySelector(`[data-part="${id}"] .press`).getBoundingClientRect(); return { x, y, width, height }; }, btn);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect.poll(() => ledB(page, red)).toBe(1);
  await page.mouse.up();
  await expect.poll(() => ledB(page, red)).toBe(0);
  await expect.poll(async () => !!(await state(page)).ch.c2).toBe(true); // 2-тапсырма
});

test("потенциометр 0 және 1023 береді", async ({ page }) => {
  await openLab(page, "bench");
  await run(page, sketch("  Serial.println(analogRead(A0));\n  delay(50);"));
  const pot = await page.evaluate(() => window.__SL.C().parts.find((p) => p.t === "pot").id);
  await page.locator(`[data-part="${pot}"]`).click();
  const last = () => page.locator("#serial").evaluate((e) => +e.textContent.trim().split("\n").pop());
  const knob = page.locator('[data-prop="pos"]');
  const seen = [];
  for (const v of [0, 1023]) {
    await slide(knob, v);
    await expect.poll(async () => [0, 1023].includes(await last())).toBe(true);
    await page.waitForTimeout(150);
    seen.push(await last());
  }
  expect([...seen].sort((a, b) => a - b)).toEqual([0, 1023]);
});

test("servo бұрышы схемаға жетеді", async ({ page }) => {
  await openLab(page, "servo");
  await run(page, "#include <Servo.h>\nServo m;\nvoid setup() {\n  m.attach(9);\n  m.write(135);\n}\nvoid loop() {\n  delay(50);\n}");
  await expect.poll(() => page.evaluate(() => Object.values(window.__SL.evalCircuit().servo)[0])).toEqual({ a: 135, pw: true });
});

test("схема тексеруі: стенд пен дұрыс тізбекте қате жоқ", async ({ page }) => {
  await openLab(page, "bench");
  await page.locator("#valB").click();
  await expect(errs(page)).toHaveText("Схемада қате табылмады.");
  await expect(await check(page, GOOD)).toHaveText("Схемада қате табылмады.");
});

test("схема тексеруі: резисторсыз, кері LED, қысқа тұйықталу, UNO жоқ", async ({ page }) => {
  await openLab(page);
  await expect(await check(page, circ([UNO, LED], ["p1.D9", "p2.A"], ["p2.K", "p1.GND1"]))).toContainText("резистор жоқ");
  await expect(await check(page, circ([UNO, LED, RES], ["p1.D9", "p3.1"], ["p3.2", "p2.K"], ["p2.A", "p1.GND1"]))).toContainText("кері қосылған");
  await expect(await check(page, circ([UNO], ["p1.5V", "p1.GND2"]))).toContainText("Қысқа тұйықталу");
  await expect(await check(page, circ([LED]))).toContainText("Arduino UNO қосылмаған");
});

test("пиндерді басып сым қосу, undo / redo", async ({ page }) => {
  await openLab(page);
  await importCircuit(page, circ([UNO, { ...LED, x: 360, y: 180 }]));
  await page.locator("#cv").scrollIntoViewIfNeeded();
  const wires = page.locator("#world .wire");
  await expect(wires).toHaveCount(0);
  await page.locator('[data-pin="p1|D9"]').click();
  await page.locator('[data-pin="p2|A"]').click();
  await expect(wires).toHaveCount(1);
  await page.locator("#undoB").click();
  await expect(wires).toHaveCount(0);
  await page.locator("#redoB").click();
  await expect(wires).toHaveCount(1);
});

test("бөлшекті қосу, 10 px қадаммен сүйреу, бұру, жою", async ({ page }) => {
  await openLab(page, "empty");
  const parts = page.locator("#world [data-part]");
  await expect(parts).toHaveCount(0);
  await page.locator('[data-add="res"]').click();
  await expect(parts).toHaveCount(1);
  const get = () => page.evaluate(() => { const { x, y, r } = window.__SL.C().parts[0]; return { x, y, r }; });
  const a = await get();
  const b = await page.locator("#world [data-part] rect").first().boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + 63, b.y + 47, { steps: 5 });
  await page.mouse.up();
  const c = await get();
  expect(c).not.toEqual(a);
  expect([c.x % 10, c.y % 10].map(Math.abs)).toEqual([0, 0]);
  await page.locator("#rotB").click();
  expect((await get()).r).toBe(90);
  await page.locator("#delB").click();
  await expect(parts).toHaveCount(0);
});

test("экспорт / импорт схеманы толық қайтарады, бөтен мәтінді қабылдамайды", async ({ page }) => {
  await openLab(page, "bench");
  await page.locator("#projB").click();
  await page.locator("#pjExp").click();
  const json = await page.locator("#pjTxt").inputValue();
  const before = JSON.parse(json);
  await page.locator("#preSel").selectOption("empty");
  await importCircuit(page, json);
  await expect(page.locator("#pjMsg")).toHaveText("Импортталды.");
  const now = await page.evaluate(() => window.__SL.C());
  expect(now.parts).toEqual(before.circ.parts);
  expect(now.wires).toEqual(before.circ.wires);
  await expect(page.locator("#code")).toHaveValue(before.code);
  for (const bad of ["бұл JSON емес", '{"app":"basqa"}', '{"app":"arduino-smartlab","circ":{"parts":[{"t":"joq","x":1,"y":1}],"wires":[]}}']) {
    await importCircuit(page, bad);
    await expect(page.locator("#pjMsg")).toContainText("Импорт сәтсіз");
  }
  expect((await page.evaluate(() => window.__SL.C())).parts.length).toBe(before.circ.parts.length);
});

test("симуляция кезінде батырма мен потенциометрді макет тақтасының пиндері жаппайды", async ({ page }) => {
  await openLab(page, "bench");
  await run(page, ON9);
  await expect(page.locator("#cvw")).toHaveClass(/running/);
  const blocked = await page.evaluate(() => ["btn", "pot"].map((t) => {
    const id = window.__SL.C().parts.find((p) => p.t === t).id;
    const r = document.querySelector(`[data-part="${id}"]`).getBoundingClientRect();
    let n = 0;
    for (let x = r.left; x < r.right; x++) for (let y = r.top; y < r.bottom; y++) if (document.elementFromPoint(x, y)?.closest(".pin")) n++;
    return n;
  }));
  expect(blocked).toEqual([0, 0]);
});
