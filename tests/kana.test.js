'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./helpers');

const LD = load();
const K = LD.kana;

test('romaji converts to hiragana', () => {
  const cases = {
    a: 'あ', ka: 'か', shi: 'し', si: 'し', chi: 'ち', ti: 'ち', tsu: 'つ', tu: 'つ', fu: 'ふ', hu: 'ふ',
    ji: 'じ', zi: 'じ', wo: 'を', kya: 'きゃ', sha: 'しゃ', sya: 'しゃ', cha: 'ちゃ', tya: 'ちゃ', ja: 'じゃ', jya: 'じゃ', zya: 'じゃ',
    nihon: 'にほん', gakkou: 'がっこう', kitte: 'きって', zasshi: 'ざっし', matcha: 'まっちゃ', maccha: 'まっちゃ',
    konnichiha: 'こんにちは', onna: 'おんな', kannji: 'かんじ', kanji: 'かんじ', "kin'en": 'きんえん', kinnen: 'きんねん',
    honn: 'ほん', hon: 'ほん', sannin: 'さんにん', shinbun: 'しんぶん', tenki: 'てんき', ryokou: 'りょこう',
    'ko-hi-': 'こーひー', toukyou: 'とうきょう', benkyou: 'べんきょう', di: 'ぢ', du: 'づ', ppa: 'っぱ',
    juppun: 'じゅっぷん', happyaku: 'はっぴゃく', nyuusu: 'にゅうす', fa: 'ふぁ', thi: 'てぃ'
  };
  for (const [r, k] of Object.entries(cases)) assert.equal(K.fromRomaji(r), k, r);
});

test('partial mode keeps an unfinished syllable while typing', () => {
  assert.equal(K.fromRomaji('k', { partial: true }), 'k');
  assert.equal(K.fromRomaji('sh', { partial: true }), 'sh');
  assert.equal(K.fromRomaji('kon', { partial: true }), 'こn');
  assert.equal(K.fromRomaji('konn', { partial: true }), 'こnn');
  assert.equal(K.fromRomaji('こnnk', { partial: true }), 'こんk');
  assert.equal(K.fromRomaji('konni', { partial: true }), 'こんに');
  assert.equal(K.fromRomaji('gakk', { partial: true }), 'がっk');
  assert.equal(K.fromRomaji('がっk', { partial: true }), 'がっk');
  assert.equal(K.fromRomaji('がっko', { partial: true }), 'がっこ');
  assert.equal(K.fromRomaji('ky', { partial: true }), 'ky');
  assert.equal(K.fromRomaji('ts', { partial: true }), 'ts');
});

test('typing a word one key at a time gives the same result as typing it whole', () => {
  for (const word of ['konnichiha', 'gakkou', 'shinbun', 'onna', 'kyou', 'ryokou', 'zasshi', 'ko-hi-', 'jitensha', 'toshokan']) {
    let field = '';
    for (const ch of word) field = K.fromRomaji(field + ch, { partial: true });
    assert.equal(K.fromRomaji(field), K.fromRomaji(word), word);
  }
});

test('kana converts to Hepburn romaji', () => {
  const cases = {
    'あ': 'a', 'し': 'shi', 'ち': 'chi', 'つ': 'tsu', 'ふ': 'fu', 'を': 'o', 'ん': 'n',
    'きって': 'kitte', 'ざっし': 'zasshi', 'まっちゃ': 'matcha', 'がっこう': 'gakkou', 'こんにちは': 'konnichiha',
    'きんえん': "kin'en", 'ほんや': "hon'ya", 'しんぶん': 'shinbun', 'コーヒー': 'koohii', 'タクシー': 'takushii',
    'りょこう': 'ryokou', 'じてんしゃ': 'jitensha', 'ひゃく': 'hyaku', 'ぢ': 'ji', 'づ': 'zu', 'ニュース': 'nyuusu'
  };
  for (const [k, r] of Object.entries(cases)) assert.equal(K.toRomaji(k), r, k);
});

test('hiragana and katakana convert both ways', () => {
  assert.equal(K.toKatakana('こーひー'), 'コーヒー');
  assert.equal(K.toHiraganaScript('テレビ'), 'てれび');
  assert.equal(K.toKatakana('きゃ'), 'キャ');
  assert.ok(K.isKana('こんにちは'));
  assert.ok(K.isKana('コーヒー'));
  assert.ok(!K.isKana('日本'));
  assert.ok(!K.isKana('abc'));
});

test('answers match however they are typed', () => {
  assert.ok(K.matches('gakkou', 'がっこう'));
  assert.ok(K.matches('がっこう', 'がっこう'));
  assert.ok(K.matches('  Gakkou ', 'がっこう'));
  assert.ok(K.matches('ko-hi-', 'コーヒー'));
  assert.ok(K.matches('koohii', 'コーヒー'));
  assert.ok(K.matches('コーヒー', 'コーヒー'));
  assert.ok(K.matches('こーひー', 'コーヒー'));
  assert.ok(K.matches('terebi', 'テレビ'));
  assert.ok(K.matches('sannin', 'さんにん'));
  assert.ok(K.matches('benkyousuru', 'べんきょうする'));
  assert.ok(!K.matches('gakko', 'がっこう'));
  assert.ok(!K.matches('', 'がっこう'));
  assert.ok(!K.matches('kite', 'きって'));
});

test('every kana in the charts round-trips through its own romaji', () => {
  for (const item of LD.ja.kana.items) {
    assert.equal(K.toRomaji(item.jp), item.romaji, item.jp);
    if (!item.ambig) {
      assert.equal(K.normalize(K.fromRomaji(item.romaji)), K.normalize(item.jp), item.jp + ' from ' + item.romaji);
    }
    /* whatever the learner types for a character must be accepted */
    assert.ok(LD.course.checkTyped({ accept: [item.kana], acceptLatin: [item.romaji] }, item.romaji).correct, item.jp);
  }
  assert.equal(LD.ja.kana.hiragana.items.length, 104);
  assert.equal(LD.ja.kana.katakana.items.length, 104);
});
