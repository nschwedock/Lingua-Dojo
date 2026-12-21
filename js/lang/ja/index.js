/* Japanese — assemble the pack and register it with the app. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var JA = LD.ja;

  var units = JA.course.units.slice();
  /* Kanji sits after the two kana units so it can be studied alongside the rest. */
  units.splice(2, 0, JA.kanji.unit);
  var order = ['hiragana', 'katakana', 'basics', 'kanji', 'daily', 'describing', 'doing', 'town'];
  units.sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });

  JA.pack = LD.course.register({
    id: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    ttsLang: 'ja-JP',
    typing: 'kana',
    items: JA.kana.items.concat(JA.course.items, JA.kanji.items),
    units: units,
    kanaCharts: { hiragana: JA.kana.hiragana.rows, katakana: JA.kana.katakana.rows },
    forms: JA.forms,
    strokes: JA.strokes || null
  });
})(typeof window !== 'undefined' ? window : globalThis);
