# zero2hero — PROJECT_STATUS and audit report

Updated: 2026-12-16 · Phase: **Phase 2 (modules 1–3) + Tinkercad-style virtual lab (part of Phase 4)**

The audit compares the app against the original master prompt plus the later request for a Tinkercad-style lab. Every result below comes from tests that were actually run.

## 1. Test results (actually run)

Command: `npx playwright test` · headless Chromium, `file://` build, 2 workers, 0 retries · 2026-12-17: **197 of 197 passed, 0 page errors.** Six deliberate translation defects (missing sentence, wrong number, split sentences, untranslated final test, Russian "если" rejected…) are caught.

| File | What is checked |
|---|---|
| `translation.spec.js` | EN/RU: same keys; tags, numbers and placeholders match the Kazakh source; every string of lessons 15–34 and tests is stored as a whole sentence; no Kazakh text on 34 lessons with every answer opened, and on 11 other pages; certificate, project passport, 390 px width. |
| `structure.spec.js` | Course map (34 lights, next lesson, module panel), five lesson steps, no section lost, answers kept between steps, teacher part hidden from pupils, language switch, 390 px in three languages. |
| `navigation.spec.js` | 4 sections and their 14 pages, all 34 lesson pages complete, unknown address, EN/RU switch, no horizontal overflow at 390 px on all pages and lessons, bottom menu on phones. |
| `lessons.spec.js` | Lessons 1–34: activity, quiz and reflection completed through real clicks; wrong answers get feedback; XP once; module tests 1–8; diagnostic and final test; the student project carried through lessons 31–34 into the portfolio; certificate only after 34 lessons. |
| `lab.spec.js` | LED, button, potentiometer, servo, circuit check, wiring, undo/redo, drag, rotate, delete, export/import. |
| `interpreter.spec.js` | All lab examples run, broken example is caught, types, loops, arrays, functions, error messages. Tinkercad sketches parse (22 and 23 use another LCD library, 26 does not exist). |
| `sensors.spec.js` | Module 4 sensors, voltage divider, circuit templates with their own code, lesson code 15, 17, 19, 20, 24, 25, 27, 30, 33 equals the Tinkercad sketches. |
| `displays.spec.js` | LCD, OLED, 7-segment, stepper (angle, time, wrong pin order, over-speed), relay contacts, soil sensor, barrier, smart home, parking, Serial plot, 2D arrays, component library buttons. |
| `teacher.spec.js` | Class table, broken input, HTML in names, real student report, reset. |

**The tests were tested:** 11 deliberate defects per stage were put into a copy of `index.html` one at a time. Stages 2–5: 10 of 11 caught at first (the relay test was too weak); after strengthening it, 11 of 11.

**Not tested automatically:** screen readers, real audio output, Safari/Firefox, touch gestures, printing of the certificate, the linguistic quality of the EN/RU texts (needs a human reader).

**Arduino sketches have NOT been compiled with avr-gcc.** Installing `arduino-cli` was blocked in this environment. To verify, run on your own computer:

```
arduino-cli core install arduino:avr
arduino-cli compile --fqbn arduino:avr:uno <sketch-folder>
```

## 2. Defects found and fixed in this audit

1. **Matching activities.** Dropping a chip onto a zone that already held a chip selected that chip instead (lesson 6, also affected lesson 1).
2. **Circuit model.** GND/5V sources were filtered out whenever no pin was excluded, so LEDs never lit.
3. **Wiring.** The dashed preview wire, and existing wire hit areas, blocked clicks on pins. Pin targets now sit on a top layer.
4. **Servo.** A servo attached without `pinMode` produced no signal in the circuit.
5. **Integer division.** The interpreter returned 3.5 for `int` 7/2; it now follows C (3).
6. **Lab view.** The canvas was not fitted to the window on first open.
7. **Palette.** Long component names overflowed; on phones the palette header overlapped the buttons.
8. **Pressing parts during simulation (found by the new tests).** Invisible breadboard pin targets covered 49% of the push button and 45% of the potentiometer, so many clicks did nothing while the sketch was running. Pins no longer catch clicks during simulation.
9. **Right answer always first.** In every quiz the correct option was written first and options were not shuffled. They are now shuffled each time.
10. **Resistor networks.** Two resistors did not form a voltage divider, and a pull-down resistor could switch off a neighbouring LED while the button was pressed. Net voltages are now solved by nodal analysis.
11. **Float printing.** `Serial.println(25.0)` printed `25`; it now prints `25.00` as on a real board.
12. **Lab view.** "Fit" cut off the left side of the UNO and long wires.

## 3. Requirement coverage

| Requirement | Status |
|---|---|
| 34-lesson structure (8 modules, 34 h) | Done |
| Full content per lesson (28-part template) | **34 of 34**. |
| Unique interactive activity per lesson | **34 of 34** |
| Quiz questions (5 per lesson) | **170 of 170**, each with an explanation |
| Module assessments (8 questions each) | **8 of 8** |
| Diagnostic test | Done (6 questions). Final test: done (20 questions, pass 12). |
| Video scripts | 34 of 34 (scripts only; no video files exist) |
| Circuit diagrams | IEC-style schematics: battery–switch–R–LED, pin–R–LED–GND, pot→A0 and LED. Lessons without circuits say why. |
| Virtual lab (Tinkercad-like) | Done: palette of 19 parts, drag-and-drop, breadboard with real internal strips, pin-to-pin wiring with bends and colours, rotate, delete, zoom/pan, undo/redo, properties, circuit check, run/stop, Serial Monitor, projects, export/import, parts list for rebuilding in Tinkercad. |
| Simulation | Educational electrical model plus an interpreter for a subset of Arduino C/C++ (labelled). Not SPICE, not AVR8js. |
| Unsupported components | None of the planned parts is missing. |
| Code editor | Highlighting, line numbers, auto-indent, templates, save/copy. `.ino` download is blocked by the sandbox; Copy is offered instead. Block mode: not built. |
| Component encyclopedia | 19 detailed entries. |
| Gamification | XP (once per activity), 6 levels, 17 badges (7 module badges), certificate after 34 lessons, no public ranking. |
| Student dashboard and analytics | Real local data only; empty states; per-test table. |
| Teacher dashboard | No server. Works now: students export a JSON report, the teacher pastes several to get a class table and a CSV copy. Guide for using Tinkercad Classrooms (class code / nicknames). Planned DB schema and access rules are described. |
| Tinkercad integration | Manual only (Tinkercad has no public classroom API): per-lesson Tinkercad link field (tinkercad.com URLs only), parts list export, teacher workflow. |
| Data and privacy | localStorage only. Nothing leaves the browser. The name is optional; reports are shared manually by the student. |
| Languages | Interface and all 34 lessons in KK/EN/RU (see "Languages" below). |
| Accessibility | Keyboard for lessons and activities, focus rings, reduced motion, labels. Lab: arrow keys move parts, R rotates, Delete removes. **Wiring needs a mouse or touch.** |
| AI tutor | Disabled: no API is configured. |
| Methodology document, pre/post test, questionnaires, defence slides | **Not yet produced.** |

- Renamed to **zero2hero** on 2026-12-17. The storage key `smartlab.v1`, the project-export tag and the LCD exercise word SMARTLAB (8 letters) are kept on purpose; teacher reports made under the old name are still accepted.
- `banner.html` added on 2026-12-18: interactive 16:9 banner for the project defence (algorithm blocks, 34 lessons with Tinkercad circuits, light-sensor demo), in Kazakh only; linked from the home page on screens wider than 900 px. Photos: Wikimedia Commons, credits are in its last block. Not tried on a real interactive panel.

### Site structure (redesigned 2026-12-17)
- Menu: 4 sections (Курс, Зертхана, Анықтамалық, Менің жұмысым) + teacher and settings icons; the former 15 items are tabs inside them. All old addresses (`#lab`, `#tests`, …) still work.
- `#dashboard` is the course map: a board with 34 lights, one per lesson; a finished lesson lights up. The old curriculum page (`#course`, hours per module) moved to the teacher section; the counters and history moved to "Оқу нәтижелері".
- A lesson is split into five steps: Түсін, Байқап көр, Құрастыр, Өзің жаса, Тексер (`STEPS` in `index.html`; address `#lesson-17-3`). Goals, 45-minute plan, video script, criteria and methods are under "Мұғалімге". "Бәрі бір бетте" shows the whole lesson (printing, projector).
- Lesson numbers, order and content are unchanged: they match the Tinkercad collection and the cross-references in the texts.
- Fonts (Geologica, Onest, JetBrains Mono; OFL) are in `fonts/`, so the site works without internet.

## 4. Known limitations

- **Interpreter.** Libraries: Servo, DHT, LiquidCrystal_I2C, Adafruit_SSD1306, Stepper (subset of functions), no `switch` loop guard, and timing follows the browser clock. `String` methods are partial.
- **Electrical model.** Resistors, photoresistor and potentiometer form a correct DC network for `analogRead`/`digitalRead`; LEDs are still on/off with a fixed threshold and are not part of that network. Push buttons have 2 legs (real ones have 4). Only one UNO is simulated. The servo needs a direct 5V connection.
- **Sensor models (simplified on purpose).** No measurement noise; speed of sound fixed at 343 m/s; photoresistor = one typical GL5528 (15 kΩ at 10 lux, gamma 0.7); PIR has no warm-up or block time and its hold time is shortened to 1–10 s. Sources are listed in `index.html` (SENS) and `content/lessons-m4.js`.
- **Display and motor models.** LCD address 0x27 and OLED 0x3C are fixed; relay is active-HIGH; soil output is linear (wetter = higher); stepper stalls above 1000 half-steps/s or with a wrong coil order, no load torque; the OLED buffer is not counted against UNO RAM.
- **Tinkercad differences.** Lesson 22 uses an I2C LCD (Tinkercad: 6 wires), 23 a real OLED model (Tinkercad: I2C LCD), 26 a stepper (Tinkercad unfinished), 28 and 29 are larger systems than the Tinkercad ones. Lesson 16 code dims an LED by PWM, the Tinkercad sketch changes blink speed. Lesson 18 uses DHT22, Tinkercad has TMP36. Both are stated in the lessons.
- **Single-browser storage.** The teacher sees data only through pasted reports.

## 5. Next tasks (in order)

1. ~~Modules 4–8, module tests, final test~~ — done 2026-12-17. Content was written by the assistant: a teacher should review it before class.
2. ~~Translate lessons 15–34, module tests 4–8 and the final test into EN/RU (stage 6)~~ — done 2026-12-17; native-speaker review still recommended.
3. Methodology document with verifiable references, questionnaires, defence presentation (stage 7).
4. Compile all sketches with `arduino-cli` and try key lessons on real hardware.
5. Tinkercad lesson 26; keyboard wiring; Supabase backend.


## Languages (EN / RU)
- The whole interface, all 34 lessons, interactive tasks, module tests, the final test, the component library, lab messages and the certificate are available in English and Russian; Kazakh stays the default.
- Approach: `content/i18n-en.js` and `content/i18n-ru.js`, keyed by the exact Kazakh source. `SL_I18N` holds words and short phrases; `SL_I18N_FULL` (about 3,000 entries per language) holds whole sentences with their `<b>`/`<code>` tags, so a sentence is never assembled from fragments. In its keys `{0}` is a number and `{*}` a part translated separately (feedback with changing values).
- 39 paragraphs of lessons 1–14 that used to be assembled from fragments were rewritten as whole sentences. Terms are uniform: «серводвигатель», «шаговый двигатель», "analog".
- Code is translated only in comments and string literals. User-entered text is never translated. Intentionally Kazakh: the letter 'Ә', the song title «Менің Қазақстаным», and the Latin-letter LCD/Serial words such as «TOLDY» (explained in brackets).
- When Kazakh text is changed, its EN/RU entry must be changed too; `translation.spec.js` reports what is missing.
- Limitation: the translations were written by the assistant and have not been reviewed by native EN/RU teachers; a review before classroom use is recommended.

## Tinkercad lessons — added
- 33 of 34 lessons were built in the owner's Tinkercad account, numbered, in the collection «Arduino SmartLab – 7-сынып (34 сабақ)». Links, status and notes: [tinkercad/README.md](tinkercad/README.md); code: `tinkercad/sketches/`.
- Checked: each finished lesson was run in the Tinkercad simulator and its title and code were confirmed after a page reload. Not tested on physical hardware.
- Substitutions (Tinkercad has no such part): DHT22 → TMP36 (lesson 18, no humidity), OLED → I2C LCD (lesson 23), stepper → DC motor with L293D (lesson 26).
- Not done: lesson 26 wiring and code; lesson descriptions (goal + task) inside Tinkercad.
