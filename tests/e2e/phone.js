#!/usr/bin/env node
/* Phone check: plays a lesson and a review by touch on an emulated iPhone,
   then confirms the app still opens with the network switched off.
   Run with: npm run test:phone   (needs Playwright, see flow.js) */
'use strict';
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const { spawn } = require('node:child_process');

let chromium, devices;
try { ({ chromium, devices } = require(process.env.PLAYWRIGHT || 'playwright')); } catch (e) {
  console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

const ROOT = path.join(__dirname, '..', '..');
const SHOTS = path.join(__dirname, 'shots');
const PORT = 4392;
const BASE = `http://localhost:${PORT}/`;
fs.mkdirSync(SHOTS, { recursive: true });

const problems = [];
const check = (ok, msg) => { if (!ok) { problems.push(msg); console.log('  FAIL ' + msg); } };
const waitForServer = () => new Promise((resolve, reject) => {
  let tries = 0;
  const ping = () => http.get(BASE, (r) => { r.resume(); resolve(); }).on('error', () => (++tries > 50 ? reject(new Error('server did not start')) : setTimeout(ping, 100)));
  ping();
});
const shot = async (page, name) => { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(150); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };

const screen = (page) => page.evaluate(() => {
  const ses = LD.ui.study._session();
  if (!ses) return { kind: 'closed' };
  if (document.querySelector('.study .intro')) return { kind: 'intro' };
  if (document.querySelector('.study-foot.is-right, .study-foot.is-wrong')) return { kind: 'feedback' };
  if (ses.finished) return { kind: 'summary' };
  const step = ses.current();
  if (step.t === 'teach') return { kind: 'teach' };
  const ex = ses.exercise();
  const out = { kind: ex.ui, ex: ex.kind, id: ex.itemId };
  if (ex.ui === 'choice') out.right = ex.options.findIndex((o) => o.correct);
  if (ex.ui === 'type') out.answer = ex.acceptLatin ? ex.acceptLatin[0] : LD.kana.toRomaji(ex.accept[0]);
  if (ex.ui === 'build') out.solution = ex.solution;
  return out;
});

/* Everything by touch: no keyboard shortcuts exist on a phone. */
async function play(page, shots = {}) {
  const seen = {};
  for (let guard = 0; guard < 300; guard++) {
    const s = await screen(page);
    const tag = s.kind + (s.ex ? ':' + s.ex : '');
    if (shots[tag] && !seen[tag]) { seen[tag] = true; await shot(page, shots[tag]); }
    if (s.kind === 'closed' || s.kind === 'summary') return;
    if (s.kind === 'intro' || s.kind === 'teach' || s.kind === 'feedback') {
      const btn = page.locator('.study-foot .btn-primary');
      const box = await btn.boundingBox();
      const vp = page.viewportSize();
      check(box && box.y + box.height <= vp.height + 1 && box.x >= 0 && box.x + box.width <= vp.width + 1, `main button is on screen (${s.kind})`);
      check(box && box.height >= 44, 'main button is at least 44px tall');
      await btn.tap();
      continue;
    }
    if (s.kind === 'choice') {
      const opt = page.locator('.option').nth(s.right);
      const box = await opt.boundingBox();
      check(box && box.height >= 44 && box.width >= 44, 'answer options are comfortable touch targets');
      await opt.tap();
      await page.waitForSelector('.study-foot.is-right');
      continue;
    }
    if (s.kind === 'type') {
      await page.locator('.answer-input').tap();
      await page.locator('.answer-input').pressSequentially(s.answer, { delay: 5 });
      await page.locator('.study-foot .btn-primary').tap();
      await page.waitForSelector('.study-foot.is-right, .study-foot.is-wrong');
      check(await page.evaluate(() => document.querySelector('.study-foot').classList.contains('is-right')), `typed answer for ${s.id} accepted`);
      continue;
    }
    if (s.kind === 'build') {
      for (const word of s.solution) {
        const texts = await page.$$eval('.build-bank button.tile', (els) => els.map((e) => { const c = e.cloneNode(true); c.querySelectorAll('rt').forEach((r) => r.remove()); return c.textContent; }));
        await page.locator('.build-bank button.tile').nth(texts.indexOf(word)).tap();
      }
      await page.locator('.study-foot .btn-primary').tap();
      await page.waitForSelector('.study-foot.is-right, .study-foot.is-wrong');
      check(await page.evaluate(() => document.querySelector('.study-foot').classList.contains('is-right')), `built sentence for ${s.id} accepted`);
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
    const iphone = devices['iPhone 14'];
    const ctx = await browser.newContext({ viewport: iphone.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: iphone.userAgent });
    if (process.env.FONT_SHIM) await require(process.env.FONT_SHIM)(ctx);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => check(false, 'page error: ' + e.message));
    const noOverflow = async (where) => {
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check(over <= 0, `no sideways scrolling on ${where} (${over}px)`);
    };

    console.log('first run and lesson 1, by touch');
    await page.goto(BASE);
    await page.waitForSelector('.welcome');
    await shot(page, '60-iphone-first-run');
    await noOverflow('first run');
    await page.locator('text=Start lesson 1').tap();
    await page.waitForSelector('.study .intro');
    await play(page, { intro: '61-iphone-intro', teach: '62-iphone-teach', 'choice:jp-en': '63-iphone-choice', 'type:type': '64-iphone-type', feedback: '65-iphone-feedback' });
    await page.waitForSelector('.summary');
    await shot(page, '66-iphone-summary');
    await page.locator('.study-foot >> text=Done').tap();
    await page.waitForSelector('.panel-review');

    console.log('words, typing and sentence building');
    await page.evaluate(() => { LD.session.markKnown(LD.course.pack().units.filter((u) => /hiragana|katakana/.test(u.id)).flatMap((u) => u.lessons.map((l) => l.id))); LD.session.markKnown(['ja.b1', 'ja.b2', 'ja.b3']); LD.app.startLesson('ja.b4'); });
    await play(page, { 'build:build': '67-iphone-build', 'type:type': '68-iphone-type-word', 'choice:cloze': '69-iphone-blank' });
    await page.waitForSelector('.summary');
    await page.locator('.study-top .icon-btn').tap();

    console.log('main screens');
    for (const r of ['today', 'learn', 'kana', 'library', 'progress', 'preferences']) {
      await page.locator(`.nav-link[href="#${r}"]`).tap();
      await page.waitForSelector('.page-' + (r === 'preferences' ? 'prefs' : r));
      await noOverflow(r);
      await shot(page, '70-iphone-' + r);
    }
    const nav = await page.locator('.nav-link').first().boundingBox();
    check(nav.height >= 44, 'tab bar buttons are at least 44px tall');
    await page.locator('.nav-link[href="#kana"]').tap();
    await page.locator('.kana-cell.known').first().tap();
    await page.waitForSelector('.dialog');
    await page.locator('text=Show stroke order').tap();
    await page.waitForTimeout(2500);
    await shot(page, '71-iphone-strokes');
    await page.locator('.dialog .icon-btn').tap();

    console.log('opens with no connection');
    const ready = await page.evaluate(async () => { if (!navigator.serviceWorker) return false; const reg = await navigator.serviceWorker.ready; return !!reg.active; });
    check(ready, 'offline copy is installed');
    await page.reload();
    await page.waitForSelector('.page');
    await page.waitForTimeout(600);
    await ctx.setOffline(true);
    await page.reload();
    await page.waitForSelector('.page-kana, .page-today', { timeout: 8000 });
    check(await page.evaluate(() => Object.keys(LD.store.lang().cards).length) > 100, 'progress is still there offline');
    await page.locator('.nav-link[href="#today"]').tap();
    await page.waitForSelector('.page-today');
    await shot(page, '72-iphone-offline');
    await ctx.setOffline(false);
  } catch (e) {
    check(false, 'crashed: ' + (e.stack || e.message));
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
  console.log(problems.length ? `\n${problems.length} problem(s)` : '\nAll good');
  process.exit(problems.length ? 1 : 0);
})();
