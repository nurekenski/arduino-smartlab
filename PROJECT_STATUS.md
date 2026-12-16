# Arduino SmartLab — PROJECT_STATUS and audit report

Updated: 2026-12-16 · Phase: **Phase 2 (modules 1–3) + Tinkercad-style virtual lab (part of Phase 4)**

The audit compares the app against the original master prompt plus the later request for a Tinkercad-style lab. Every result below comes from tests that were actually run.

## 1. Test results (actually run)

Headless Chromium (Playwright), `file://` build, run on 2026-12-16: **43 of 43 automated checks passed, 0 page errors.**

| Area | What was checked |
|---|---|
| Navigation | 48 views render with content: 14 pages and lessons 1–34. |
| Lessons 2–14 | Each lesson's activity reaches completion through real clicks: hotspots, Ohm's law, IDE, ordering, type matching, HIGH/LOW, if-builder, loops, blink frequency, animation, RGB, buzzer, traffic light. Wrong answers get explanatory feedback (L8 and L14 tested). |
| Completion and XP | Lesson 5 reaches 3/3 requirements. Repeating an activity adds no XP (375 → 375). The module 2 test is scored. |
| Circuit model | LEDs light only through a closed circuit. A button pressed on the canvas drives the LED. Moving the potentiometer wiper gives 0 and 1023. The servo angle shows. |
| Circuit check | Flags a missing resistor, a reversed LED and a 5V–GND short. The full bench circuit passes. |
| Editor | Wiring by clicking pins, undo/redo, drag with 10 px snap, export/import round trip, bad import rejected. |
| Interpreter | All 16 lab examples run on the bench with no errors. The buggy example is caught. Integer division 7/2 = 3. |
| Teacher | Class table built from two pasted reports; broken input ignored. |
| Responsive | No horizontal overflow at 390 px (lesson 3, lab). |

**Not tested automatically:** screen readers, real audio output, Safari/Firefox, touch gestures.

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

## 3. Requirement coverage

| Requirement | Status |
|---|---|
| 34-lesson structure (8 modules, 34 h) | Done |
| Full content per lesson (28-part template) | **14 of 34** (lessons 1–14). Lessons 15–34: titles, objectives and planned activities only. |
| Unique interactive activity per lesson | **14 of 34** |
| Quiz questions (5 per lesson) | **70 of 170**, each with an explanation |
| Module assessments (8 questions each) | **3 of 8** (modules 1–3) |
| Diagnostic test | Done (6 questions). Final/post-test: not built. |
| Video scripts | 14 of 34 (scripts only; no video files exist) |
| Circuit diagrams | IEC-style schematics: battery–switch–R–LED, pin–R–LED–GND, pot→A0 and LED. Lessons without circuits say why. |
| Virtual lab (Tinkercad-like) | Done: palette of 9 parts, drag-and-drop, breadboard with real internal strips, pin-to-pin wiring with bends and colours, rotate, delete, zoom/pan, undo/redo, properties, circuit check, run/stop, Serial Monitor, projects, export/import, parts list for rebuilding in Tinkercad. |
| Simulation | Educational electrical model plus an interpreter for a subset of Arduino C/C++ (labelled). Not SPICE, not AVR8js. |
| Unsupported components | 10 listed as "later": photoresistor, DHT22, HC-SR04, PIR, LCD, OLED, 7-segment, stepper, relay, soil sensor. |
| Code editor | Highlighting, line numbers, auto-indent, templates, save/copy. `.ino` download is blocked by the sandbox; Copy is offered instead. Block mode: not built. |
| Component encyclopedia | 6 detailed entries; 14 pending datasheet verification. |
| Gamification | XP (once per activity), 6 levels, 11 badges (3 module badges), no public ranking. |
| Student dashboard and analytics | Real local data only; empty states; per-test table. |
| Teacher dashboard | No server. Works now: students export a JSON report, the teacher pastes several to get a class table and a CSV copy. Guide for using Tinkercad Classrooms (class code / nicknames). Planned DB schema and access rules are described. |
| Tinkercad integration | Manual only (Tinkercad has no public classroom API): per-lesson Tinkercad link field (tinkercad.com URLs only), parts list export, teacher workflow. |
| Data and privacy | localStorage only. Nothing leaves the browser. The name is optional; reports are shared manually by the student. |
| Languages | Interface menu in KK/EN/RU. Lesson content is Kazakh only. |
| Accessibility | Keyboard for lessons and activities, focus rings, reduced motion, labels. Lab: arrow keys move parts, R rotates, Delete removes. **Wiring needs a mouse or touch.** |
| AI tutor | Disabled: no API is configured. |
| Methodology document, pre/post test, questionnaires, defence slides | **Not yet produced.** |

## 4. Known limitations

- **Interpreter.** No `#include` except `Servo.h`, no 2D arrays, no `switch` loop guard, and timing follows the browser clock. `String` methods are partial.
- **Electrical model.** Resistors only mark a path as current-limited (no voltage dividers). Push buttons have 2 legs (real ones have 4). Only one UNO is simulated. The servo needs a direct 5V connection.
- **Single-browser storage.** The teacher sees data only through pasted reports.

## 5. Next tasks (in order)

1. Module 4 (lessons 15–20): add the photoresistor, DHT22 (model), HC-SR04 (distance slider) and PIR (motion toggle) to the circuit model, plus content.
2. Modules 5–6: LCD/OLED/7-segment display components, servo lessons, stepper (with a driver), barrier.
3. Modules 7–8: smart-system models, project builder, final project workspace.
4. Module tests 4–8, final post-test, evaluation instruments.
5. Methodology document with verifiable references; defence presentation.
6. Compile all sketches with `arduino-cli`; keyboard wiring; Supabase backend (Phase 5).


## Languages (EN / RU) — added
- The whole interface and the content of lessons 1–14 (theory, interactive tasks, quizzes, module tests 1–3, lab messages, code comments and Serial strings in examples) are available in English and Russian; Kazakh stays the default.
- Approach: dictionaries `content/i18n-en.js` and `content/i18n-ru.js` (2,929 entries each), keyed by the exact Kazakh source text and applied at runtime. Code is translated only in comments and string literals; identifiers and logic are not changed. User-entered text (names, portfolio answers, sketches) is never translated.
- Tests actually run: automated sweep of all 48 views in EN and RU (answers revealed) — no Kazakh text left except intentional items (the class letter 'Ә', the song title «Менің Қазақстаным», the language name in the selector). Kazakh functional suite re-run: 43/43 passed, 0 page errors.
- Limitation: translations were written by the assistant and have not been reviewed by native EN/RU teachers; a review before classroom use is recommended. Lessons 15–34 do not exist yet in any language.


## Tinkercad lessons — added
- 33 of 34 lessons were built in the owner's Tinkercad account, numbered, in the collection «Arduino SmartLab – 7-сынып (34 сабақ)». Links, status and notes: [tinkercad/README.md](tinkercad/README.md); code: `tinkercad/sketches/`.
- Checked: each finished lesson was run in the Tinkercad simulator and its title and code were confirmed after a page reload. Not tested on physical hardware.
- Substitutions (Tinkercad has no such part): DHT22 → TMP36 (lesson 18, no humidity), OLED → I2C LCD (lesson 23), stepper → DC motor with L293D (lesson 26).
- Not done: lesson 26 wiring and code; lesson descriptions (goal + task) inside Tinkercad.
