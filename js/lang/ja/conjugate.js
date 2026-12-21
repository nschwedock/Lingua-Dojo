/* Japanese — verb and adjective forms.
   Course data stores the dictionary form and a word class; the polite, て,
   past and negative forms shown in the app are worked out here. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var JA = (LD.ja = LD.ja || {});

  /* godan endings: dictionary ending → [i-stem, te-form ending, a-stem] */
  var GODAN = {
    'う': ['い', 'って', 'わ'],
    'つ': ['ち', 'って', 'た'],
    'る': ['り', 'って', 'ら'],
    'む': ['み', 'んで', 'ま'],
    'ぶ': ['び', 'んで', 'ば'],
    'ぬ': ['に', 'んで', 'な'],
    'く': ['き', 'いて', 'か'],
    'ぐ': ['ぎ', 'いで', 'が'],
    'す': ['し', 'して', 'さ']
  };

  function past(te) {
    return te.slice(0, -1) + (te.slice(-1) === 'で' ? 'だ' : 'た');
  }

  function verbForms(word, pos, isKana) {
    var stem = word.slice(0, -1);
    var end = word.slice(-1);
    if (pos === 'v2') {
      return { masu: stem + 'ます', te: stem + 'て', ta: stem + 'た', nai: stem + 'ない' };
    }
    if (pos === 'v1') {
      var g = GODAN[end];
      if (!g) return null;
      var te = stem + g[1];
      /* 行く is the one godan verb whose て-form is irregular */
      if (word === '行く' || word === 'いく') te = stem + 'って';
      var nai = stem + g[2] + 'ない';
      if (word === 'ある') nai = 'ない';
      return { masu: stem + g[0] + 'ます', te: te, ta: past(te), nai: nai };
    }
    if (pos === 'v3') {
      if (word.slice(-2) === 'する') {
        var pre = word.slice(0, -2);
        return { masu: pre + 'します', te: pre + 'して', ta: pre + 'した', nai: pre + 'しない' };
      }
      if (word === '来る' || word === 'くる') {
        if (isKana) return { masu: 'きます', te: 'きて', ta: 'きた', nai: 'こない' };
        return { masu: '来ます', te: '来て', ta: '来た', nai: '来ない' };
      }
    }
    return null;
  }

  function adjForms(word, pos) {
    if (pos === 'adj-i') {
      var stem = word === 'いい' ? 'よ' : word.slice(0, -1);
      return { neg: stem + 'くない', past: stem + 'かった', negPast: stem + 'くなかった', adv: stem + 'く' };
    }
    if (pos === 'adj-na') {
      return { neg: word + 'じゃない', past: word + 'だった', negPast: word + 'じゃなかった', attr: word + 'な' };
    }
    return null;
  }

  /* Returns { label: { jp, kana } … } or null when the word does not conjugate. */
  JA.forms = function (item) {
    var jp, kana;
    if (item.pos === 'v1' || item.pos === 'v2' || item.pos === 'v3') {
      jp = verbForms(item.jp, item.pos, false);
      kana = verbForms(item.kana, item.pos, true);
      if (!jp || !kana) return null;
      return [
        { label: 'Polite', jp: jp.masu, kana: kana.masu },
        { label: 'て-form', jp: jp.te, kana: kana.te },
        { label: 'Past', jp: jp.ta, kana: kana.ta },
        { label: 'Negative', jp: jp.nai, kana: kana.nai }
      ];
    }
    if (item.pos === 'adj-i' || item.pos === 'adj-na') {
      jp = adjForms(item.jp, item.pos);
      kana = adjForms(item.kana, item.pos);
      var rows = [
        { label: 'Negative', jp: jp.neg, kana: kana.neg },
        { label: 'Past', jp: jp.past, kana: kana.past },
        { label: 'Past negative', jp: jp.negPast, kana: kana.negPast }
      ];
      if (jp.attr) rows.unshift({ label: 'Before a noun', jp: jp.attr, kana: kana.attr });
      return rows;
    }
    return null;
  };

  JA._verbForms = verbForms;
  JA._adjForms = adjForms;
})(typeof window !== 'undefined' ? window : globalThis);
