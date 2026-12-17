# Arduino SmartLab

**Үйрен. Бағдарламала. Құрастыр. Жаңалық аш.** — Learn. Code. Build. Innovate.

An interactive learning platform for Arduino for grade 7 (Computer Science and Robotics): 34 hours, 8 modules, interface in Kazakh.
Academic project for the "Online Teaching Methods" course.

## Run
The app is `index.html` plus lesson content in `content/*.js` (loaded with plain `<script>` tags). Open it in a browser, or serve it locally:
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
GitHub Pages: Settings → Pages → Branch `main` / root.

## Contents
- 15 pages; course map (34 lessons); all 34 lessons complete, 170 quiz questions, 8 module tests and a final test
- Interactive activities engine (choices, classification, drag-and-drop), XP awarded once per activity
- Tinkercad-style virtual lab: drag-and-drop parts, breadboard, wiring, circuit check, simulation (educational model + Arduino C/C++ subset interpreter, not real compilation)
- Progress is saved only in the browser (localStorage)

Status and limitations: [PROJECT_STATUS.md](PROJECT_STATUS.md)

## Project structure
```
index.html            the whole app (pages, lab, interpreter, styles)
fonts/                Geologica, Onest, JetBrains Mono (SIL OFL), used offline
content/              lesson content and EN/RU dictionaries (plain JS)
tinkercad/README.md   the 34 Tinkercad lessons: links, status, notes
tinkercad/sketches/   Arduino code of each Tinkercad lesson (lesson_NN.ino)
tests/                automated tests (Playwright)
PROJECT_STATUS.md     what works, what is limited, next tasks
HANDOFF.md            how to continue the project in a new chat (ready prompt)
```

## Tests
The app itself needs no build or install. Only the tests need Node.js 18+:
```bash
npm install
npx playwright install chromium
npm test
```
A new lesson must also get its activity in `ACT` in `tests/lessons.spec.js`; a test fails until it does.

## Upload to GitHub
1. On github.com create an empty repository (for example `arduino-smartlab`), without README.
2. Unzip `arduino-smartlab.zip`, open a terminal in the folder and run:
```bash
git init
git add .
git commit -m "Arduino SmartLab"
git branch -M main
git remote add origin https://github.com/<your-name>/arduino-smartlab.git
git push -u origin main
```
   Or without a terminal: on the empty repository page choose **uploading an existing file** and drag all files and folders in.
3. Settings → Pages → Branch `main`, folder `/ (root)` → Save. The site opens at `https://<your-name>.github.io/arduino-smartlab/`.

No license file is included: choose one (for example MIT or CC BY 4.0) before publishing if others may reuse the work.


## Languages
Kazakh (default), English and Russian, for the interface and all 34 lessons — switch in Settings. Dictionaries: `content/i18n-en.js`, `content/i18n-ru.js`.
