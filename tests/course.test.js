'use strict';
/* Checks on the Japanese course itself: every item is well formed, reachable
   from a lesson, and every exercise that can be generated for it is fair. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./helpers');

const LD = load();
const U = LD.util;
const K = LD.kana;
const pack = LD.course.pack('ja');
const byType = (t) => pack.items.filter((i) => i.type === t);
const PUNCT = /[。、？！]/g;

test('the course has the expected shape', () => {
  assert.deepEqual(pack.units.map((u) => u.id), ['hiragana', 'katakana', 'basics', 'kanji', 'daily', 'describing', 'doing', 'town']);
  assert.equal(byType('kana').length, 208);
  assert.ok(byType('vocab').length >= 270, 'vocab: ' + byType('vocab').length);
  assert.ok(byType('kanji').length >= 95, 'kanji: ' + byType('kanji').length);
  assert.ok(byType('grammar').length >= 38, 'grammar: ' + byType('grammar').length);
  assert.ok(byType('phrase').length >= 32, 'phrases: ' + byType('phrase').length);
});

test('every item belongs to exactly one lesson, and lessons are a sensible size', () => {
  const count = {};
  for (const lesson of pack.lessonList) {
    assert.ok(lesson.items.length >= 3 && lesson.items.length <= 12, lesson.id + ' has ' + lesson.items.length + ' items');
    assert.equal(new Set(lesson.items).size, lesson.items.length, lesson.id + ' repeats an item');
    for (const id of lesson.items) count[id] = (count[id] || 0) + 1;
  }
  for (const item of pack.items) assert.equal(count[item.id], 1, item.id + ' appears in ' + (count[item.id] || 0) + ' lessons');
  assert.equal(new Set(pack.lessonList.map((l) => l.id)).size, pack.lessonList.length);
});

test('words: readings are kana, markup is balanced, meanings are distinct', () => {
  const en = new Map();
  const jp = new Map();
  for (const w of byType('vocab')) {
    assert.ok(!/[{}|]/.test(w.jp), w.id + ' has stray markup');
    assert.ok(K.isKana(w.kana), w.id + ' reading is not kana: ' + w.kana);
    assert.ok(w.en && w.en.trim() === w.en, w.id);
    assert.ok(['n', 'v1', 'v2', 'v3', 'adj-i', 'adj-na', 'adv', 'pron', 'num', 'ctr', 'expr', 'sfx'].includes(w.pos), w.id + ' pos ' + w.pos);
    assert.ok(!en.has(w.en), `"${w.en}" is the meaning of both ${en.get(w.en)} and ${w.id}`);
    assert.ok(!jp.has(w.jp), w.jp + ' defined twice');
    en.set(w.en, w.id);
    jp.set(w.jp, w.id);
    if (U.hasKanji(w.jp)) assert.notEqual(w.jp, w.kana, w.id);
    for (const a of w.alt || []) assert.ok(K.isKana(a), w.id + ' alt');
    if (w.pos === 'v2') assert.ok(/[いきぎしじちにひびみりえけげせぜてでねへべめれ]る$/.test(w.kana), w.id + ' does not look like a る-verb');
    if (w.pos === 'v1') assert.ok(/[うくぐすつぬぶむる]$/.test(w.kana), w.id);
    if (w.pos === 'adj-i') assert.ok(/い$/.test(w.kana), w.id);
  }
});

test('sentences: every token has a kana reading and tiles can rebuild the sentence', () => {
  const sentences = [];
  for (const p of byType('phrase')) sentences.push([p.id, p]);
  for (const g of byType('grammar')) g.examples.forEach((e, i) => sentences.push([g.id + '#' + i, e]));
  assert.ok(sentences.length >= 110, 'sentences: ' + sentences.length);
  for (const [id, s] of sentences) {
    assert.ok(s.tokens.length >= 1, id);
    assert.ok(!/[{}|*]/.test(s.jp), id + ' has stray markup: ' + s.jp);
    assert.ok(K.isKana(s.kana.replace(PUNCT, '')), id + ' reading is not kana: ' + s.kana);
    assert.ok(s.en && /[A-Za-z]/.test(s.en), id);
    assert.equal(s.tokens.map((t) => t.text).join(''), s.jp, id);
  }
});

test('fill-in blanks offer three wrong answers that differ from the right one', () => {
  let blanks = 0;
  for (const g of byType('grammar')) {
    assert.ok(g.examples.length >= 2, g.id + ' needs at least two examples');
    assert.ok(g.explain.length >= 1 && g.pattern && g.title, g.id);
    for (const e of g.examples) {
      const cloze = e.tokens.filter((t) => t.cloze);
      if (!cloze.length) { assert.equal(e.x, null, g.id + ' has choices but no blank'); continue; }
      blanks++;
      assert.equal(cloze.length, 1, g.id + ' should blank one token per sentence');
      assert.ok(Array.isArray(e.x) && e.x.length === 3, g.id + ' needs three wrong choices');
      assert.equal(new Set(e.x.concat([cloze[0].text])).size, 4, g.id + ' choices repeat');
    }
  }
  assert.ok(blanks >= 15, 'blanks: ' + blanks);
});

test('kanji: one character each, with readings and example words that use it', () => {
  const seen = new Set();
  for (const k of byType('kanji')) {
    assert.equal([...k.jp].length, 1, k.id);
    assert.ok(U.hasKanji(k.jp), k.id);
    assert.ok(!seen.has(k.jp), k.jp + ' twice');
    seen.add(k.jp);
    assert.ok(Number.isInteger(k.strokes) && k.strokes >= 1 && k.strokes <= 20, k.id);
    assert.ok(k.on.length + k.kun.length >= 1, k.id);
    for (const r of k.on) assert.ok(/^[\u30a1-\u30fa]+$/.test(r), k.id + ' on ' + r);
    for (const r of k.kun) assert.ok(/^[\u3041-\u3096.]+$/.test(r), k.id + ' kun ' + r);
    assert.ok(k.words.length >= 1, k.id);
    for (const w of k.words) {
      assert.ok(w.jp.includes(k.jp), k.id + ' example ' + w.jp + ' does not use it');
      assert.ok(K.isKana(w.kana), k.id + ' example reading ' + w.kana);
      assert.ok(w.en, k.id);
    }
  }
});

test('words that appear in several places always carry the same reading', () => {
  const readings = new Map();
  const note = (src, where) => {
    const re = /\{([^|{}]+)\|([^|{}]+)\}/g;
    let m;
    while ((m = re.exec(src))) {
      const prev = readings.get(m[1]);
      /* a kanji string may have more than one valid reading; list the known ones */
      const ok = { '何': ['なに', 'なん'], '一': ['いち', 'ひと'], '二': ['に', 'ふた'], '三': ['さん', 'みっ'], '四': ['よん', 'よっ'], '五': ['ご', 'いつ'],
        '分': ['ふん', 'わ'], '行': ['い'], '来': ['く', 'き', 'こ'], '日': ['にち'], '月': ['げつ', 'つき'], '火': ['か', 'ひ'], '水': ['みず', 'すい'], '木': ['もく', 'き'],
        '金': ['きん', 'かね'], '土': ['ど', 'つち'], '時': ['じ'], '後': ['うし', 'あと'], '出': ['で', 'だ'], '入': ['はい', 'い'], '白': ['しろ'], '少': ['すこ', 'すく'], '近': ['ちか'],
        '七': ['なな'], '八': ['はち', 'やっ'], '九': ['きゅう', 'ここの'], '十': ['じゅう', 'とお'], '六': ['ろく', 'むっ'], '子': ['こ'], '話': ['はな', 'はなし'], '人': ['ひと', 'にん'], '半': ['はん'], '父': ['ちち', 'とう'], '母': ['はは', 'かあ'] }[m[1]];
      if (ok) { assert.ok(ok.includes(m[2]), `${m[1]} read ${m[2]} in ${where}`); continue; }
      if (prev) assert.equal(m[2], prev.r, `${m[1]} is read ${prev.r} in ${prev.where} but ${m[2]} in ${where}`);
      else readings.set(m[1], { r: m[2], where });
    }
  };
  for (const it of pack.items) {
    if (it.src) note(it.src, it.id);
    if (it.type === 'grammar') { it.examples.forEach((e) => note(e.src, it.id)); it.explain.forEach((p) => note(p, it.id + ' text')); }
    if (it.type === 'kanji') it.words.forEach((w) => note(w.src, it.id));
    if (it.note) note(it.note, it.id + ' note');
  }
  for (const l of pack.lessonList) if (l.intro) l.intro.paras.forEach((p) => note(p, l.id + ' intro'));
});

test('every exercise for every item is well formed', () => {
  const rand = U.rng(7);
  let made = 0;
  for (const item of pack.items) {
    const kinds = LD.course.kindsFor(item, { audio: true, typing: true, listening: true });
    assert.ok(kinds.length >= 1, item.id + ' has no exercise');
    assert.ok(LD.course.kindsFor(item, { audio: false, typing: false }).length >= 1, item.id + ' needs audio or typing to be quizzed');
    for (const kind of kinds) {
      for (let round = 0; round < 3; round++) {
        const ex = LD.course.exercise(item, { kind, rand, audio: true, lang: 'ja' });
        made++;
        assert.ok(ex.instruction, item.id + ' ' + kind);
        if (ex.ui === 'choice') {
          assert.equal(ex.options.length, 4, `${item.id} ${kind}: ${ex.options.length} options`);
          assert.equal(ex.options.filter((o) => o.correct).length, 1, item.id + ' ' + kind);
          assert.equal(new Set(ex.options.map((o) => o.html)).size, 4, `${item.id} ${kind}: duplicate options`);
          for (const o of ex.options) assert.ok(o.html, item.id + ' ' + kind + ' empty option');
          if (ex.listen) assert.ok(ex.prompt.say, item.id + ' nothing to say');
        } else if (ex.ui === 'type') {
          assert.ok(ex.accept.length >= 1 && ex.answerHtml, item.id + ' ' + kind);
          for (const a of ex.accept) {
            assert.ok(LD.course.checkTyped(ex, a).correct, `${item.id} ${kind}: rejects its own answer ${a}`);
            assert.ok(LD.course.checkTyped(ex, K.toRomaji(a)).correct, `${item.id} ${kind}: rejects romaji ${K.toRomaji(a)}`);
          }
          assert.ok(!LD.course.checkTyped(ex, 'zzz').correct);
          assert.ok(LD.course.checkTyped(ex, '   ').empty);
        } else if (ex.ui === 'build') {
          assert.ok(ex.tiles.length >= 3, item.id);
          assert.deepEqual(ex.tiles.map((t) => t.text).sort(), ex.solution.slice().sort(), item.id);
          assert.ok(LD.course.checkBuild(ex, ex.solution).correct);
          assert.ok(!LD.course.checkBuild(ex, ex.solution.slice().reverse()).correct || ex.solution.join() === ex.solution.slice().reverse().join());
        } else {
          assert.fail('unknown ui ' + ex.ui);
        }
      }
    }
  }
  assert.ok(made > 2000, 'exercises made: ' + made);
});

test('the same sound is never offered as a wrong answer for a kana', () => {
  const rand = U.rng(3);
  const ji = pack.index['ja.h.ji'];
  for (let i = 0; i < 200; i++) {
    const ex = LD.course.exercise(ji, { kind: 'en-jp', rand, lang: 'ja' });
    assert.ok(!ex.options.some((o) => o.html === 'ぢ'), 'ぢ offered against じ');
  }
  assert.deepEqual(LD.course.kindsFor(pack.index['ja.h.di'], { audio: true }), ['jp-en', 'type']);
  assert.deepEqual(LD.course.kindsFor(pack.index['ja.h.wo'], { audio: true }), ['jp-en', 'type']);
});

test('verb and adjective forms', () => {
  const f = (jp) => Object.fromEntries(LD.ja.forms(pack.index['ja.v.' + jp]).map((r) => [r.label, r.jp + '/' + r.kana]));
  assert.deepEqual(f('食べる'), { Polite: '食べます/たべます', 'て-form': '食べて/たべて', Past: '食べた/たべた', Negative: '食べない/たべない' });
  assert.deepEqual(f('飲む'), { Polite: '飲みます/のみます', 'て-form': '飲んで/のんで', Past: '飲んだ/のんだ', Negative: '飲まない/のまない' });
  assert.deepEqual(f('買う'), { Polite: '買います/かいます', 'て-form': '買って/かって', Past: '買った/かった', Negative: '買わない/かわない' });
  assert.deepEqual(f('行く'), { Polite: '行きます/いきます', 'て-form': '行って/いって', Past: '行った/いった', Negative: '行かない/いかない' });
  assert.deepEqual(f('書く'), { Polite: '書きます/かきます', 'て-form': '書いて/かいて', Past: '書いた/かいた', Negative: '書かない/かかない' });
  assert.deepEqual(f('話す'), { Polite: '話します/はなします', 'て-form': '話して/はなして', Past: '話した/はなした', Negative: '話さない/はなさない' });
  assert.deepEqual(f('待つ'), { Polite: '待ちます/まちます', 'て-form': '待って/まって', Past: '待った/まった', Negative: '待たない/またない' });
  assert.deepEqual(f('遊ぶ'), { Polite: '遊びます/あそびます', 'て-form': '遊んで/あそんで', Past: '遊んだ/あそんだ', Negative: '遊ばない/あそばない' });
  assert.deepEqual(f('帰る'), { Polite: '帰ります/かえります', 'て-form': '帰って/かえって', Past: '帰った/かえった', Negative: '帰らない/かえらない' });
  assert.deepEqual(f('来る'), { Polite: '来ます/きます', 'て-form': '来て/きて', Past: '来た/きた', Negative: '来ない/こない' });
  assert.deepEqual(f('する'), { Polite: 'します/します', 'て-form': 'して/して', Past: 'した/した', Negative: 'しない/しない' });
  assert.deepEqual(f('勉強する'), { Polite: '勉強します/べんきょうします', 'て-form': '勉強して/べんきょうして', Past: '勉強した/べんきょうした', Negative: '勉強しない/べんきょうしない' });
  assert.deepEqual(f('ある'), { Polite: 'あります/あります', 'て-form': 'あって/あって', Past: 'あった/あった', Negative: 'ない/ない' });
  assert.deepEqual(f('いる'), { Polite: 'います/います', 'て-form': 'いて/いて', Past: 'いた/いた', Negative: 'いない/いない' });
  assert.deepEqual(f('高い'), { Negative: '高くない/たかくない', Past: '高かった/たかかった', 'Past negative': '高くなかった/たかくなかった' });
  assert.deepEqual(f('いい'), { Negative: 'よくない/よくない', Past: 'よかった/よかった', 'Past negative': 'よくなかった/よくなかった' });
  assert.deepEqual(f('静か'), { 'Before a noun': '静かな/しずかな', Negative: '静かじゃない/しずかじゃない', Past: '静かだった/しずかだった', 'Past negative': '静かじゃなかった/しずかじゃなかった' });
  assert.equal(LD.ja.forms(pack.index['ja.v.本']), null);
  /* every verb and adjective in the course conjugates */
  for (const w of byType('vocab')) {
    if (/^v|^adj/.test(w.pos)) assert.ok(LD.ja.forms(w), w.id + ' has no forms');
  }
});

test('the polite forms used in example sentences match the conjugator', () => {
  /* collect every form the conjugator can produce, then make sure each
     ます-family verb in a sentence starts with a known polite stem */
  const stems = new Set();
  for (const w of byType('vocab')) {
    if (!/^v/.test(w.pos)) continue;
    const polite = LD.ja.forms(w)[0].jp;
    stems.add(polite.slice(0, -2));
    stems.add(LD.ja.forms(w)[1].jp);
  }
  const endings = /(ます|ません|ました|ませんでした|ましょう|たい|たくない)$/;
  let checked = 0;
  for (const g of byType('grammar').concat(byType('phrase'))) {
    const list = g.examples || [g];
    for (const e of list) {
      for (const t of e.tokens) {
        const m = t.text.match(endings);
        if (!m || !U.hasKanji(t.text) || t.text === 'います' || t.text === 'あります' || /^(ござい|お願いし|ありがとう)/.test(t.text) || t.text === 'いただきます' || t.text === 'きます') continue;
        const stem = t.text.slice(0, -m[0].length);
        assert.ok(stems.has(stem), `${g.id}: "${t.text}" is not a form of a verb taught in the course`);
        checked++;
      }
    }
  }
  assert.ok(checked >= 30, 'checked ' + checked);
});

test('every kana and kanji has stroke-order data, and stroke counts agree', () => {
  const strokes = LD.ja.strokes;
  for (const item of pack.items) {
    if (item.type !== 'kana' && item.type !== 'kanji') continue;
    for (const ch of item.jp) {
      assert.ok(Array.isArray(strokes[ch]) && strokes[ch].length >= 1, 'no strokes for ' + ch);
      for (const d of strokes[ch]) assert.match(d, /^M[\d.,\-\sA-Za-z]+$/, 'odd path for ' + ch);
    }
    if (item.type === 'kanji') assert.equal(strokes[item.jp].length, item.strokes, item.jp + ' stroke count');
  }
});
