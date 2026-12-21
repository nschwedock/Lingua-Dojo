# Lingua Dojo

A desktop app for learning languages. The first course is **Japanese**, from
the very first character to holding a simple conversation.

Lingua Dojo teaches in short lessons, then brings each thing back for review
just before you would forget it (spaced repetition). A few minutes a day is
enough.

## Start it

You need nothing installed except a web browser.

| On | Do this |
| --- | --- |
| macOS | Double-click **Start Lingua Dojo.command** |
| Windows | Double-click **Start Lingua Dojo.bat** |
| Linux | Run `./start.sh` |
| Anything | Double-click **index.html** |

The launchers open the app in your browser. If [Node.js](https://nodejs.org)
is installed they serve it from `http://localhost:4173` (the same as running
`npm start`); if not, they open `index.html` directly, which works just as
well.

To give it its own window and desktop icon, open it in Chrome or Edge and
choose **Install Lingua Dojo** (or *Cast, save and share → Install page as
app*) from the browser menu.

Keep using the same way of opening it: browsers store progress separately for
`localhost` and for a file opened directly. **Settings → Save backup file**
moves your progress between the two, or to another computer.

## On an iPhone or iPad

Lingua Dojo is a web app that installs to the Home Screen, where it opens full
screen with its own icon and works without a connection. It needs to be opened
once from a web address (`https://…`), for example this repository published
with GitHub Pages.

1. Open the address in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Open Lingua Dojo from the Home Screen from then on.

Typed answers use the ordinary English keyboard: romaji turns into kana as you
type. Audio uses the Japanese voice built into iOS.

Progress is stored on the device, separately from any computer. To carry it
across, use **Settings → Copy backup** on one device and **Restore from pasted
text** on the other. On Android, Chrome offers **Install app** in the same way.

## What is in the Japanese course

| | |
| --- | --- |
| Hiragana and katakana | all 208 characters and combinations, with audio, example words and animated stroke order |
| Vocabulary | 271 words, each with its reading and, for verbs and adjectives, its main forms |
| Kanji | 98 characters with meanings, readings, stroke order and example words |
| Grammar | 38 points explained in plain English, with 136 example sentences |
| Phrases | 32 everyday expressions |

89 lessons in 8 units: Hiragana, Katakana, First conversations, Kanji, Daily
life, Describing things, Getting things done, Out and about. Units are
independent, so kana, words and kanji can be studied side by side. If you
already read kana, the first screen lets you skip those lessons.

### How you practise

- **Multiple choice**, in both directions. Wrong answers are drawn only from
  things you have already been taught.
- **Typing.** Type romaji and it turns into kana as you go, so no Japanese
  keyboard is needed. `-` gives the long mark ー.
- **Listening**, using the Japanese voice built into your computer.
- **Sentence building**, putting word tiles in order.
- **Fill in the blank** for particles.
- **Flashcards**, if you prefer to grade yourself (Settings → Review style).

Every answer feeds the review schedule. New items come back after ten
minutes, then a day, then three days, eight, twenty, and so on; a forgotten
item comes back sooner.

### Keyboard

| Key | Does |
| --- | --- |
| `1`–`4` | choose an answer, or grade a flashcard |
| `1`–`9`, `Backspace` | pick or remove a word tile |
| `Enter` | check, continue |
| `Space` | hear it again, or show a flashcard's answer |
| `Esc` | leave the session |
| `R` / `L` | from any main screen: start reviews / start the next lesson |
| `/` | search the library |

## Your progress

Progress is saved automatically in your browser, on your computer. Nothing is
sent anywhere. **Settings → Your progress** saves a backup file, restores one,
or erases everything.

Spoken audio uses the voices installed on your computer. If none is Japanese,
the speaker buttons and listening exercises switch themselves off; installing
a Japanese voice in your system's speech settings turns them on.

## Project layout

There is no build step and there are no dependencies. The app is plain HTML,
CSS and JavaScript loaded with `<script>` tags, so it runs from a double-click.

```
index.html            the page
css/app.css           all styling (light and dark)
js/core/              the engine, with no knowledge of any one language
  util.js             helpers, dates, the {漢字|かんじ} reading markup
  kana.js             romaji ⇄ kana conversion and answer matching
  srs.js              the spaced-repetition scheduler
  store.js            saving, backup and restore
  audio.js            speech and answer chimes
  course.js           course registry and exercise generation
  session.js          lessons, reviews and drills
js/lang/ja/           the Japanese course
  kana.js             hiragana and katakana
  course.js           words, phrases, grammar and the lesson path
  kanji.js            kanji and their lessons
  conjugate.js        verb and adjective forms
  strokes.js          stroke-order drawings (generated, see NOTICE.md)
js/ui/                screens
js/platform.js        the few things that depend on where the app runs
sw.js                 keeps a copy on the device so it opens offline
tools/serve.js        the local web server behind `npm start`
tests/                unit tests and a browser walkthrough
```

### Checks

```
npm test            45 unit tests: scheduler, kana conversion, sessions,
                    storage, and the integrity of every item and exercise
npm run test:e2e    plays through lessons and reviews in a real browser
                    (needs Playwright; see tests/e2e/flow.js)
npm run test:phone  the same by touch on an emulated iPhone, then offline
```

The readings, word classes and stroke counts were written by hand and then
cross-checked against the JMdict and KANJIDIC2 dictionaries.

### Editing the course

Course text is written once, with readings attached to the kanji:

```js
V('{食|た}べる', 'to eat', 'v2')
{ jp: '{私|わたし} は パン *を {食|た}べます 。', en: 'I eat bread.', x: ['に', 'へ', 'か'] }
```

Spaces mark the word tiles. `*` marks the word that a fill-in exercise blanks
out, and `x` lists the wrong choices offered for it. Kana readings, romaji,
furigana and verb forms are all derived from this, so there is one place to
fix a mistake. Run `npm test` after any change: it checks every item and
generates every possible exercise.

### Adding another language

A language is a "pack": a list of items and the units of lessons that
introduce them. Add a folder under `js/lang/`, build the pack the way
`js/lang/ja/index.js` does, call `LD.course.register(pack)`, and add its
script tags to `index.html`. The scheduler, sessions, storage and screens are
shared. Japanese-specific pieces a new pack would replace or leave out are the
kana chart, the romaji typing helper and the conjugation table.

## Licence

Code and course content: MIT (see `LICENSE`). The stroke-order data comes from
KanjiVG under CC BY-SA 3.0 (see `NOTICE.md`).
