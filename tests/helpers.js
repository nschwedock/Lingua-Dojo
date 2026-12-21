/* Load the app's plain-script modules into Node for testing. */
'use strict';
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const CORE = ['util', 'kana', 'srs', 'store', 'course', 'session'].map((f) => `js/core/${f}.js`);
const JA = ['kana', 'conjugate', 'course', 'kanji', 'strokes', 'index'].map((f) => `js/lang/ja/${f}.js`);

function load() {
  delete globalThis.LD;
  for (const f of CORE.concat(JA)) {
    const full = path.join(ROOT, f);
    delete require.cache[full];
    require(full);
  }
  const LD = globalThis.LD;
  LD.store.init({ backend: null });
  return LD;
}

/* A clock the test controls. */
function clock(start) {
  let t = start;
  const now = () => t;
  now.advance = (ms) => { t += ms; };
  now.set = (ms) => { t = ms; };
  return now;
}

module.exports = { load, clock, ROOT, CORE, JA };
