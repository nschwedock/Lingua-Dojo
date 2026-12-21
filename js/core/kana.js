/* Lingua Dojo — romaji ⇄ kana conversion.
   Lets learners type Japanese answers on a plain keyboard (no IME needed) and
   derives Hepburn romaji for display from kana, so course data stores kana only. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var K = (LD.kana = {});

  /* Hepburn readings for single kana and digraphs (canonical output table). */
  var H2R = {
    'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o',
    'か': 'ka', 'き': 'ki', 'く': 'ku', 'け': 'ke', 'こ': 'ko',
    'さ': 'sa', 'し': 'shi', 'す': 'su', 'せ': 'se', 'そ': 'so',
    'た': 'ta', 'ち': 'chi', 'つ': 'tsu', 'て': 'te', 'と': 'to',
    'な': 'na', 'に': 'ni', 'ぬ': 'nu', 'ね': 'ne', 'の': 'no',
    'は': 'ha', 'ひ': 'hi', 'ふ': 'fu', 'へ': 'he', 'ほ': 'ho',
    'ま': 'ma', 'み': 'mi', 'む': 'mu', 'め': 'me', 'も': 'mo',
    'や': 'ya', 'ゆ': 'yu', 'よ': 'yo',
    'ら': 'ra', 'り': 'ri', 'る': 'ru', 'れ': 're', 'ろ': 'ro',
    'わ': 'wa', 'を': 'o', 'ん': 'n',
    'が': 'ga', 'ぎ': 'gi', 'ぐ': 'gu', 'げ': 'ge', 'ご': 'go',
    'ざ': 'za', 'じ': 'ji', 'ず': 'zu', 'ぜ': 'ze', 'ぞ': 'zo',
    'だ': 'da', 'ぢ': 'ji', 'づ': 'zu', 'で': 'de', 'ど': 'do',
    'ば': 'ba', 'び': 'bi', 'ぶ': 'bu', 'べ': 'be', 'ぼ': 'bo',
    'ぱ': 'pa', 'ぴ': 'pi', 'ぷ': 'pu', 'ぺ': 'pe', 'ぽ': 'po',
    'きゃ': 'kya', 'きゅ': 'kyu', 'きょ': 'kyo',
    'しゃ': 'sha', 'しゅ': 'shu', 'しょ': 'sho',
    'ちゃ': 'cha', 'ちゅ': 'chu', 'ちょ': 'cho',
    'にゃ': 'nya', 'にゅ': 'nyu', 'にょ': 'nyo',
    'ひゃ': 'hya', 'ひゅ': 'hyu', 'ひょ': 'hyo',
    'みゃ': 'mya', 'みゅ': 'myu', 'みょ': 'myo',
    'りゃ': 'rya', 'りゅ': 'ryu', 'りょ': 'ryo',
    'ぎゃ': 'gya', 'ぎゅ': 'gyu', 'ぎょ': 'gyo',
    'じゃ': 'ja', 'じゅ': 'ju', 'じょ': 'jo',
    'ぢゃ': 'ja', 'ぢゅ': 'ju', 'ぢょ': 'jo',
    'びゃ': 'bya', 'びゅ': 'byu', 'びょ': 'byo',
    'ぴゃ': 'pya', 'ぴゅ': 'pyu', 'ぴょ': 'pyo',
    /* combinations used mostly in katakana loanwords */
    'ふぁ': 'fa', 'ふぃ': 'fi', 'ふぇ': 'fe', 'ふぉ': 'fo',
    'てぃ': 'ti', 'でぃ': 'di', 'とぅ': 'tu', 'どぅ': 'du',
    'うぃ': 'wi', 'うぇ': 'we', 'うぉ': 'wo',
    'しぇ': 'she', 'じぇ': 'je', 'ちぇ': 'che',
    'つぁ': 'tsa', 'つぃ': 'tsi', 'つぇ': 'tse', 'つぉ': 'tso',
    'ゔ': 'vu', 'ゔぁ': 'va', 'ゔぃ': 'vi', 'ゔぇ': 've', 'ゔぉ': 'vo',
    'でゅ': 'dyu', 'ふゅ': 'fyu',
    'ぁ': 'a', 'ぃ': 'i', 'ぅ': 'u', 'ぇ': 'e', 'ぉ': 'o',
    'ゃ': 'ya', 'ゅ': 'yu', 'ょ': 'yo'
  };

  /* Romaji → hiragana (input table). Starts from the Hepburn table reversed,
     then adds the other spellings people actually type. */
  var R2H = {};
  Object.keys(H2R).forEach(function (kana) {
    var r = H2R[kana];
    /* skip small kana and the ambiguous rows; they get explicit entries below */
    if ('ぁぃぅぇぉゃゅょ'.indexOf(kana) !== -1) return;
    if (kana === 'を' || kana === 'ぢ' || kana === 'づ' || kana.charAt(0) === 'ぢ') return;
    if (!R2H[r]) R2H[r] = kana;
  });
  var EXTRA = {
    si: 'し', ti: 'ち', tu: 'つ', hu: 'ふ', zi: 'じ', wo: 'を',
    di: 'ぢ', du: 'づ',
    sya: 'しゃ', syu: 'しゅ', syo: 'しょ', shya: 'しゃ', shyu: 'しゅ', shyo: 'しょ',
    tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ', cya: 'ちゃ', cyu: 'ちゅ', cyo: 'ちょ',
    chya: 'ちゃ', chyu: 'ちゅ', chyo: 'ちょ',
    zya: 'じゃ', zyu: 'じゅ', zyo: 'じょ', jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ',
    dya: 'ぢゃ', dyu: 'ぢゅ', dyo: 'ぢょ',
    thi: 'てぃ', dhi: 'でぃ', twu: 'とぅ', dwu: 'どぅ',
    wi: 'うぃ', we: 'うぇ', who: 'うぉ',
    xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ',
    la: 'ぁ', li: 'ぃ', lu: 'ぅ', le: 'ぇ', lo: 'ぉ',
    xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ', lya: 'ゃ', lyu: 'ゅ', lyo: 'ょ',
    xtu: 'っ', xtsu: 'っ', ltu: 'っ', ltsu: 'っ',
    fu: 'ふ', ji: 'じ', zu: 'ず', o: 'お', n: 'ん',
    /* overrides for the loanword combos, whose Hepburn spellings collide with wapuro ones */
    tsi: 'つぃ'
  };
  Object.keys(EXTRA).forEach(function (k) { R2H[k] = EXTRA[k]; });
  delete R2H.n; /* ん is handled by rule, not by table */

  var MAX_KEY = 4;
  var PREFIXES = {};
  Object.keys(R2H).forEach(function (k) {
    for (var i = 1; i < k.length; i++) PREFIXES[k.slice(0, i)] = true;
  });

  var VOWELS = 'aiueo';
  function isVowel(c) { return c !== '' && VOWELS.indexOf(c) !== -1; }
  function isConsonant(c) { return c >= 'a' && c <= 'z' && !isVowel(c); }

  K.isHiragana = function (ch) { return ch >= '\u3041' && ch <= '\u3096'; };
  K.isKatakana = function (ch) { return (ch >= '\u30a1' && ch <= '\u30fa') || ch === 'ー'; };
  K.isKana = function (s) {
    if (!s) return false;
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (!K.isHiragana(c) && !K.isKatakana(c)) return false;
    }
    return true;
  };

  K.toKatakana = function (s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += c >= 0x3041 && c <= 0x3096 ? String.fromCharCode(c + 0x60) : s.charAt(i);
    }
    return out;
  };

  K.toHiraganaScript = function (s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += c >= 0x30a1 && c <= 0x30f6 ? String.fromCharCode(c - 0x60) : s.charAt(i);
    }
    return out;
  };

  /* Convert typed romaji to hiragana.
     opts.partial: keep an unfinished trailing syllable ("k", "sh", a lone "n")
     as typed, so the function can run on every keystroke.
     Kana already in the string passes through untouched. */
  K.fromRomaji = function (input, opts) {
    var partial = !!(opts && opts.partial);
    var s = String(input || '').toLowerCase();
    var out = '';
    var i = 0;
    while (i < s.length) {
      var c = s.charAt(i);
      var next = s.charAt(i + 1);
      if (c === '-') { out += 'ー'; i++; continue; }
      if (c < 'a' || c > 'z') { out += c; i++; continue; }

      if (c === 'n') {
        if (next === "'") { out += 'ん'; i += 2; continue; }
        if (next === 'n') {
          var after = s.charAt(i + 2);
          /* "onna" → おんな (second n starts な); "kannji"/"honn" → かんじ/ほん */
          if (isVowel(after) || after === 'y') { out += 'ん'; i += 1; continue; }
          if (after === '' && partial) {
            /* "nn" so far: the next key decides between んに… and ん + consonant */
            out += 'nn'; i += 2; continue;
          }
          out += 'ん'; i += 2; continue;
        }
        if (next === '') {
          if (partial) { out += 'n'; i++; continue; }
          out += 'ん'; i++; continue;
        }
        if (!isVowel(next) && next !== 'y') { out += 'ん'; i++; continue; }
      }

      /* doubled consonant → small っ  (kitte → きって, matcha → まっちゃ) */
      if (isConsonant(c) && c !== 'n') {
        if (next === c || (c === 't' && next === 'c' && s.charAt(i + 2) === 'h')) {
          out += 'っ'; i++; continue;
        }
      }

      var matched = false;
      for (var len = Math.min(MAX_KEY, s.length - i); len >= 1; len--) {
        var chunk = s.substr(i, len);
        if (R2H[chunk]) { out += R2H[chunk]; i += len; matched = true; break; }
      }
      if (matched) continue;

      if (partial) {
        var rest = s.slice(i);
        if (rest.length <= MAX_KEY && (PREFIXES[rest] || rest === 'n')) { out += rest; break; }
      }
      out += c;
      i++;
    }
    return out;
  };

  /* Kana → Hepburn romaji (for display and for accepting romaji answers). */
  K.toRomaji = function (kana) {
    var s = K.toHiraganaScript(String(kana || ''));
    var out = '';
    var sokuon = false;
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c === 'っ') { sokuon = true; continue; }
      if (c === 'ー') {
        var last = out.charAt(out.length - 1);
        if (isVowel(last)) out += last;
        continue;
      }
      var two = s.substr(i, 2);
      var r;
      if (two.length === 2 && H2R[two]) { r = H2R[two]; i++; }
      else if (H2R[c]) { r = H2R[c]; }
      else { if (sokuon) { sokuon = false; } out += c; continue; }

      if (c === 'ん') {
        var nx = s.charAt(i + 1);
        var nr = H2R[s.substr(i + 1, 2)] || H2R[nx] || '';
        out += (nr && (isVowel(nr.charAt(0)) || nr.charAt(0) === 'y')) ? "n'" : 'n';
        continue;
      }
      if (sokuon) {
        out += r.charAt(0) === 'c' ? 't' : r.charAt(0);
        sokuon = false;
      }
      out += r;
    }
    return out;
  };

  /* Reduce a reading to a comparable form: hiragana only, long-vowel marks
     expanded to the vowel they lengthen, spaces and punctuation dropped. */
  var VOWEL_OF = {};
  Object.keys(H2R).forEach(function (k) {
    var r = H2R[k];
    VOWEL_OF[k.charAt(k.length - 1)] = r.charAt(r.length - 1);
  });
  var VOWEL_KANA = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' };

  K.normalize = function (s) {
    s = K.toHiraganaScript(String(s || '')).replace(/[\s、。？！?!.,・「」~〜]/g, '');
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c === 'ー' && out.length) {
        var v = VOWEL_OF[out.charAt(out.length - 1)];
        out += (v && VOWEL_KANA[v]) || 'ー';
      } else {
        out += c;
      }
    }
    return out;
  };

  /* Does what the learner typed (romaji, kana or a mix) match the reading? */
  K.matches = function (typed, reading) {
    var t = K.normalize(K.fromRomaji(String(typed || '').trim()));
    return t !== '' && t === K.normalize(reading);
  };

  K._tables = { H2R: H2R, R2H: R2H };
})(typeof window !== 'undefined' ? window : globalThis);
