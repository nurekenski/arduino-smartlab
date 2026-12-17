// Барлық тестке ортақ құралдар.
const base = require("@playwright/test");
const path = require("path");
const fs = require("fs");
const vm = require("vm");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "..");
const APP = pathToFileURL(path.join(ROOT, "index.html")).href;
const KEY = "smartlab.v1";

// Сабақ деректерін content/ ішінен тікелей оқимыз: жауап кілттері тестте қайталанбайды.
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of fs.readdirSync(path.join(ROOT, "content")).filter((f) => /^lessons-.*\.js$/.test(f)).sort())
  vm.runInContext(fs.readFileSync(path.join(ROOT, "content", f), "utf8"), ctx);
const LESSONS = ctx.window.SL_LESSONS;
const MODTESTS = ctx.window.SL_MODTESTS;
const FINAL = ctx.window.SL_FINAL;

// Әр тестте бос localStorage; бет қатесі (pageerror) шықса, тест құлайды.
const test = base.test.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.route(/^https?:/, (r) => r.abort()); // интернетсіз: тек Google Fonts сұралады
    await use(page);
    base.expect(errors, "бет қателері (pageerror)").toEqual([]);
  },
});
const expect = base.expect;

async function open(page, hash = "dashboard") {
  await page.goto(`${APP}#${hash}`);
  await expect(page.locator("#view h1").first()).toBeVisible();
  // Сабақтың бәрін бір бетте ашамыз («Бәрі бір бетте»); қадамдық көрініс structure.spec.js ішінде тексеріледі
  const all = page.locator('#allB[aria-pressed="false"]');
  if (/^lesson-\d+$/.test(hash) && await all.count()) await all.click();
}
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || "{}"), KEY);
const xpOf = async (page) => Object.values((await state(page)).xp || {}).reduce((a, b) => a + b.p, 0);
const hasXp = async (page, id) => !!((await state(page)).xp || {})[id];

// Қалыпты input оқиғасы бар сырғытпа (range)
const slide = (loc, v) => loc.fill(String(v));

// mcq() тестін тапсыру. pick(q) — таңдалатын жауаптың индексі
async function answer(page, box, qs, pick) {
  for (let i = 0; i < qs.length; i++) await page.locator(`${box} [data-q="${i}"][data-o="${pick(qs[i])}"]`).click();
}
const right = (q) => q.o.findIndex((o) => o[1]);
const wrong = (q) => q.o.findIndex((o) => !o[1]);

async function match(page, box, zones) {
  for (let i = 0; i < zones.length; i++) {
    await page.locator(`${box} [data-c="${i}"]`).click();
    await page.locator(`${box} .zone[data-z="${zones[i]}"] h4`).click();
  }
  await page.locator(`${box} [data-check]`).click();
}

async function reflect(page) {
  await page.locator("#r1").fill("Бүгін жаңа тақырыпты меңгердім");
  await page.locator("#r2").fill("Код жазу қиын болды");
  await page.locator("#r3").fill("Үйдегі жобамда қолданамын");
  await page.locator('input[name=self][value="0"]').check();
  await page.locator('[data-act="saveReflN"], [data-act="saveRefl"]').click();
}

/* ---- зертхана ---- */
async function openLab(page, preset) {
  await open(page, "lab");
  await expect(page.locator("#world [data-part]").first()).toBeVisible();
  if (preset) await page.locator("#preSel").selectOption(preset);
}
async function run(page, code) {
  if (code != null) await page.locator("#code").fill(code);
  await page.locator("#runB").click();
}
async function importCircuit(page, circ, code = "") {
  if (await page.locator("#projP").isHidden()) await page.locator("#projB").click();
  await page.locator("#pjTxt").fill(typeof circ === "string" ? circ : JSON.stringify({ app: "arduino-smartlab", v: 1, circ, code }));
  await page.locator("#pjImp").click();
}
// Жанып тұрған LED саны, модельдің өз есебінен (evalCircuit)
const ledB = (page, id) => page.evaluate((id) => window.__SL.evalCircuit().led[id]?.b ?? null, id);
const errs = (page) => page.locator("#errs");
const sketch = (loop, setup = "") => `void setup() {\n  Serial.begin(9600);\n${setup}\n}\nvoid loop() {\n${loop}\n}`;

module.exports = { ROOT, APP, KEY, LESSONS, MODTESTS, FINAL, test, expect, open, state, xpOf, hasXp, slide, answer, right, wrong, match, reflect, openLab, run, importCircuit, ledB, errs, sketch };
