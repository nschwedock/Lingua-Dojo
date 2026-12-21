#!/usr/bin/env node
/* End-to-end check in a real browser: plays through lessons and reviews the
   way a learner would, on desktop and phone sizes, in light and dark.

   Needs Playwright (not a dependency of the app itself):
     npm i -D playwright && npx playwright install chromium
     npm run test:e2e
   Set CHROME=/path/to/chrome to use an installed browser instead.
   Screenshots are written to tests/e2e/shots/. */
'use strict';
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const { spawn } = require('node:child_process');

let chromium;
try { ({ chromium } = require(process.env.PLAYWRIGHT || 'playwright')); } catch (e) {
  console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

const ROOT = path.join(__dirname, '..', '..');
const SHOTS = path.join(__dirname, 'shots');
const PORT = 4391;
const BASE = `http://localhost:${PORT}/`;
fs.mkdirSync(SHOTS, { recursive: true });

const problems = [];
const check = (ok, msg) => { if (!ok) { problems.push(msg); console.log('  FAIL ' + msg); } };

function waitForServer() {
  return new Promise((resolve, reject) => {
    let tries = 0;
    const ping = () => http.get(BASE, (r) => { r.resume(); resolve(); }).on('error', () => (++tries > 50 ? reject(new Error('server did not start')) : setTimeout(ping, 100)));
    ping();
  });
}

async function shot(page, name) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(SHOTS, name + '.png') });
}

/* What is on the study screen right now? */
const screen = (page) => page.evaluate(() => {
  const ses = LD.ui.study._session();
  if (!ses) return { kind: 'closed' };
  if (document.querySelector('.study .intro')) return { kind: 'intro' };
  if (document.querySelector('.study-foot.is-right, .study-foot.is-wrong')) return { kind: 'feedback' };
  if (ses.finished) return { kind: 'summary' };
  const step = ses.current();
  if (step.t === 'teach') return { kind: 'teach', id: step.id };
  const ex = ses.exercise();
  const out = { kind: ex.ui, ex: ex.kind, id: ex.itemId };
  if (ex.ui === 'choice') { out.right = ex.options.findIndex((o) => o.correct); out.count = ex.options.length; }
  if (ex.ui === 'type') out.answer = ex.acceptLatin ? ex.acceptLatin[0] : LD.kana.toRomaji(ex.accept[0]);
  if (ex.ui === 'build') out.solution = ex.solution;
  return out;
});

/* Play a session to the end. `mistakes` answers that many questions wrongly first. */
async function play(page, { mistakes = 0, shots = {} } = {}) {
  const seen = {};
  let wrongLeft = mistakes;
  for (let guard = 0; guard < 400; guard++) {
    const s = await screen(page);
    const tag = s.kind + (s.ex ? ':' + s.ex : '');
    if (shots[tag] && !seen[tag]) { seen[tag] = true; await shot(page, shots[tag]); }
    if (s.kind === 'closed') return seen;
    if (s.kind === 'summary') return seen;
    if (s.kind === 'intro' || s.kind === 'teach' || s.kind === 'feedback') { await page.keyboard.press('Enter'); continue; }
    if (s.kind === 'choice') {
      const wrong = wrongLeft > 0;
      if (wrong) wrongLeft--;
      /* a lesson's first questions may offer three choices rather than four */
      await page.keyboard.press(String(((wrong ? s.right + 1 : s.right) % s.count) + 1));
      await page.waitForSelector('.study-foot.is-right, .study-foot.is-wrong');
      const fb = await page.evaluate(() => document.querySelector('.study-foot').classList.contains('is-right'));
      check(fb === !wrong, `choice ${s.ex} for ${s.id}: expected ${wrong ? 'wrong' : 'right'}`);
      if (shots['feedback:' + (wrong ? 'wrong' : 'right')] && !seen['fb' + wrong]) { seen['fb' + wrong] = true; await shot(page, shots['feedback:' + (wrong ? 'wrong' : 'right')]); }
      continue;
    }
    if (s.kind === 'type') {
      await page.waitForSelector('.answer-input');
      await page.locator('.answer-input').pressSequentially(s.answer, { delay: 5 });
      if (shots['type:filled'] && !seen.filled) { seen.filled = true; await shot(page, shots['type:filled']); }
      await page.keyboard.press('Enter');
      await page.waitForSelector('.study-foot.is-right, .study-foot.is-wrong');
      const ok = await page.evaluate(() => document.querySelector('.study-foot').classList.contains('is-right'));
      check(ok, `typed answer "${s.answer}" for ${s.id} was rejected`);
      continue;
    }
    if (s.kind === 'build') {
      for (const word of s.solution) {
        const texts = await page.$$eval('.build-bank button.tile', (els) => els.map((e) => { const c = e.cloneNode(true); c.querySelectorAll('rt').forEach((r) => r.remove()); return c.textContent; }));
        const i = texts.indexOf(word);
        check(i !== -1, `tile "${word}" missing for ${s.id}`);
        await page.keyboard.press(String(i + 1));
      }
      if (shots['build:filled'] && !seen.bfilled) { seen.bfilled = true; await shot(page, shots['build:filled']); }
      await page.keyboard.press('Enter');
      await page.waitForSelector('.study-foot.is-right, .study-foot.is-wrong');
      const ok = await page.evaluate(() => document.querySelector('.study-foot').classList.contains('is-right'));
      check(ok, `built sentence for ${s.id} was rejected`);
      continue;
    }
    if (s.kind === 'card') {
      await page.keyboard.press(' ');
      await page.waitForSelector('.grades');
      if (shots['card:back'] && !seen.cardback) { seen.cardback = true; await shot(page, shots['card:back']); }
      await page.keyboard.press('3');
      continue;
    }
    throw new Error('unexpected screen ' + JSON.stringify(s));
  }
  throw new Error('session did not finish');
}

(async () => {
  const server = spawn(process.execPath, [path.join(ROOT, 'tools', 'serve.js'), '--no-open', '--port', String(PORT)], { stdio: 'ignore' });
  let browser;
  try {
    await waitForServer();
    browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    if (process.env.FONT_SHIM) await require(process.env.FONT_SHIM)(ctx);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => check(false, 'page error: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_TUNNEL|ERR_FAILED|Failed to load resource/.test(m.text())) check(false, 'console error: ' + m.text()); });
    await page.clock.install({ time: new Date('2026-12-21T09:30:00') });

    console.log('first run');
    await page.goto(BASE);
    await page.waitForSelector('.welcome');
    await shot(page, '01-today-first-run');

    console.log('lesson 1 (hiragana vowels), with two mistakes');
    await page.click('text=Start lesson 1');
    await page.waitForSelector('.study .intro');
    await shot(page, '02-lesson-intro');
    await play(page, { mistakes: 2, shots: { teach: '03-teach-kana', 'choice:jp-en': '04-choice-kana', 'choice:en-jp': '05-choice-kana-reverse', 'type:type': '06-type-kana', 'feedback:wrong': '07-feedback-wrong', 'feedback:right': '08-feedback-right' } });
    await page.waitForSelector('.summary');
    await shot(page, '09-lesson-summary');
    let state = await page.evaluate(() => JSON.parse(localStorage.getItem('lingua-dojo:v1')));
    check(Object.keys(state.langs.ja.cards).length === 5, 'five cards after lesson 1, got ' + Object.keys(state.langs.ja.cards).length);
    check(!!state.langs.ja.lessons['ja.h1'], 'lesson 1 recorded as done');
    await page.click('.study-foot >> text=Done');
    await page.waitForSelector('.panel-review');
    await shot(page, '10-today-after-lesson');
    check(await page.locator('.stamps li.done').count() === 1, 'today is stamped');

    console.log('progress survives a reload');
    await page.reload();
    await page.waitForSelector('.panel-review');
    check((await page.locator('.know-grid').innerText()).includes('5'), 'learned count shown after reload');

    console.log('review, eleven minutes later');
    await page.clock.fastForward('11:00');
    await page.reload();
    await page.waitForSelector('.panel-review.has-due');
    check((await page.locator('.big-number').innerText()).startsWith('5'), 'five cards due');
    await page.keyboard.press('r');
    await page.waitForSelector('.study .quiz');
    await play(page, { mistakes: 1 });
    await page.waitForSelector('.summary');
    await shot(page, '11-review-summary');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    if ((await screen(page)).kind !== 'closed') { await play(page); await page.keyboard.press('Escape'); }

    console.log('words, grammar and sentence building');
    await page.evaluate(() => { LD.session.markKnown(LD.course.pack().units.filter((u) => /hiragana|katakana/.test(u.id)).flatMap((u) => u.lessons.map((l) => l.id))); LD.session.markKnown(['ja.b1']); LD.app.refresh(); });
    await page.evaluate(() => LD.app.startLesson('ja.b2'));
    await play(page, { shots: { teach: '12-teach-phrase', 'choice:jp-en': '13-choice-word', 'choice:cloze': '14-fill-blank', 'build:build': '15-build', 'build:filled': '16-build-filled', 'type:type': '17-type-word', 'type:filled': '18-type-filled', 'type:read': '19-type-reading' } });
    await page.waitForSelector('.summary');
    await page.keyboard.press('Escape');
    for (const id of ['ja.b3', 'ja.b4', 'ja.d2']) {
      if (id === 'ja.d2') await page.evaluate(() => LD.session.markKnown(['ja.d1']));
      await page.evaluate((l) => LD.app.startLesson(l), id);
      await play(page, { shots: { 'choice:cloze': '14-fill-blank', 'build:build': '15-build', 'build:filled': '16-build-filled', 'type:read': '19-type-reading', 'choice:listen': '20-listen' } });
      await page.waitForSelector('.summary');
      await page.keyboard.press('Escape');
    }
    await page.evaluate(() => { const g = LD.course.pack().index['ja.g.masu']; LD.ui.study.showDetail(g); });
    await shot(page, '21-grammar-detail');
    await page.keyboard.press('Escape');

    console.log('kanji lesson');
    await page.evaluate(() => LD.app.startLesson('ja.kj1'));
    await play(page, { shots: { intro: '22-kanji-intro', teach: '23-teach-kanji', 'choice:jp-en': '24-choice-kanji' } });
    await page.keyboard.press('Escape');

    console.log('flashcard reviews, a day later');
    await page.clock.fastForward('30:00:00');
    await page.evaluate(() => { LD.store.setSetting('reviewStyle', 'flashcards'); });
    await page.reload();
    await page.waitForSelector('.panel-review.has-due');
    await page.click('text=Start review');
    await page.waitForSelector('.flashcard');
    await shot(page, '25-flashcard-front');
    await play(page, { shots: { 'card:back': '26-flashcard-back' } });
    await page.waitForSelector('.summary');
    await page.keyboard.press('Escape');
    await page.evaluate(() => { LD.store.setSetting('reviewStyle', 'quiz'); });

    console.log('main screens');
    for (const r of ['today', 'learn', 'kana', 'library', 'progress', 'preferences']) {
      await page.goto(BASE + '#' + r);
      await page.waitForSelector('.page-' + (r === 'preferences' ? 'prefs' : r));
      await shot(page, '30-' + r);
    }
    await page.goto(BASE + '#library');
    await page.fill('.search-input', 'taberu');
    check((await page.locator('.library-list').innerText()).includes('to eat'), 'library finds 食べる by romaji');
    await page.fill('.search-input', 'water');
    check((await page.locator('.library-list').innerText()).includes('水'), 'library finds 水 by meaning');
    await page.fill('.search-input', '食');
    await shot(page, '31-library-search');
    await page.click('.library-list .item-row');
    await page.waitForSelector('.dialog');
    await shot(page, '32-word-detail');
    await page.keyboard.press('Escape');

    console.log('backup and restore');
    const backup = await page.evaluate(() => LD.store.exportJSON());
    await page.evaluate(() => LD.store.reset());
    check(await page.evaluate(() => Object.keys(LD.store.lang().cards).length) === 0, 'reset clears cards');
    const restored = await page.evaluate((b) => LD.store.importJSON(b), backup);
    check(restored.ok && restored.cards > 100, 'restore brings the cards back');
    check(!(await page.evaluate(() => LD.store.importJSON('not json'))).ok, 'bad backup is refused');

    console.log('dark theme');
    await page.evaluate(() => { LD.store.setSetting('theme', 'dark'); LD.app.applySettings(); });
    for (const r of ['today', 'learn', 'kana']) { await page.goto(BASE + '#' + r); await page.waitForTimeout(80); await shot(page, '40-dark-' + r); }
    await page.evaluate(() => LD.app.startLesson('ja.d4'));
    await page.evaluate(() => LD.session.markKnown(['ja.d1', 'ja.d2', 'ja.d3']));
    await play(page, { shots: { teach: '41-dark-teach', 'choice:jp-en': '42-dark-choice', 'build:filled': '43-dark-build', 'feedback:right': '44-dark-feedback' } });
    await page.keyboard.press('Escape');
    await page.evaluate(() => { LD.store.setSetting('theme', 'light'); LD.app.applySettings(); });

    console.log('phone size');
    await page.setViewportSize({ width: 390, height: 780 });
    for (const r of ['today', 'learn', 'kana', 'library', 'progress']) { await page.goto(BASE + '#' + r); await page.waitForTimeout(80); await shot(page, '50-phone-' + r); }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(overflow <= 0, 'no sideways scrolling on a phone (overflow ' + overflow + 'px)');
    await page.evaluate(() => LD.app.startLesson('ja.d5'));
    await play(page, { shots: { teach: '51-phone-teach', 'choice:jp-en': '52-phone-choice', 'build:filled': '53-phone-build', 'type:filled': '54-phone-type', 'feedback:right': '55-phone-feedback' } });
    await page.waitForSelector('.summary');
    await shot(page, '56-phone-summary');
  } catch (e) {
    check(false, 'crashed: ' + (e.stack || e.message));
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
  console.log(problems.length ? `\n${problems.length} problem(s)` : '\nAll good');
  process.exit(problems.length ? 1 : 0);
})();
