/* Lingua Dojo — shared helpers. Plain script: attaches to the global LD namespace. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var U = (LD.util = {});

  U.escapeHtml = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  /* Small seedable PRNG (mulberry32) so sessions can be tested deterministically. */
  U.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  U.random = Math.random;

  U.shuffle = function (arr, rand) {
    var a = arr.slice();
    var r = rand || U.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  };

  U.sample = function (arr, n, rand) {
    return U.shuffle(arr, rand).slice(0, n);
  };

  U.pick = function (arr, rand) {
    return arr[Math.floor((rand || U.random)() * arr.length)];
  };

  U.uniq = function (arr) {
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      if (!seen[arr[i]]) {
        seen[arr[i]] = true;
        out.push(arr[i]);
      }
    }
    return out;
  };

  /* Local calendar day as YYYY-MM-DD. A "study day" rolls over at 4am so a
     late-night session still counts for the evening it belongs to. */
  U.dayKey = function (ms, rolloverHour) {
    var d = new Date((ms == null ? Date.now() : ms) - (rolloverHour == null ? 4 : rolloverHour) * 3600000);
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  };

  U.addDays = function (key, n) {
    var p = key.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2] + n, 12);
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  };

  /* End of the study day containing `ms` (next 4am local). */
  U.endOfStudyDay = function (ms, rolloverHour) {
    var h = rolloverHour == null ? 4 : rolloverHour;
    var d = new Date(ms == null ? Date.now() : ms);
    var end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, 0, 0, 0);
    if (end.getTime() <= d.getTime()) end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, h, 0, 0, 0);
    return end.getTime();
  };

  /* ---- Ruby markup -------------------------------------------------------
     Course text is written once, with readings attached to the kanji they
     belong to:   {私|わたし} は {学生|がくせい} です 。
     Spaces separate tokens (used for sentence-building tiles) and are removed
     for display. A leading * marks a token that can be blanked out in a
     fill-in exercise.                                                        */
  var RUBY = /\{([^|{}]+)\|([^|{}]+)\}/g;

  U.rubyText = function (s) {
    return s.replace(RUBY, '$1');
  };
  U.rubyKana = function (s) {
    return s.replace(RUBY, '$2');
  };
  U.rubyHtml = function (s) {
    var out = '';
    var last = 0;
    var m;
    RUBY.lastIndex = 0;
    while ((m = RUBY.exec(s))) {
      out += U.escapeHtml(s.slice(last, m.index));
      out += '<ruby>' + U.escapeHtml(m[1]) + '<rt>' + U.escapeHtml(m[2]) + '</rt></ruby>';
      last = m.index + m[0].length;
    }
    return out + U.escapeHtml(s.slice(last));
  };

  U.PUNCT = /^[。、？！「」・…]+$/;

  /* Parse a tokenised sentence into tokens with text / kana / html each. */
  U.parseSentence = function (src) {
    var tokens = src
      .trim()
      .split(/\s+/)
      .map(function (raw) {
        var cloze = raw.charAt(0) === '*';
        if (cloze) raw = raw.slice(1);
        return {
          raw: raw,
          text: U.rubyText(raw),
          kana: U.rubyKana(raw),
          html: U.rubyHtml(raw),
          cloze: cloze,
          punct: U.PUNCT.test(raw)
        };
      });
    return {
      tokens: tokens,
      text: tokens.map(function (t) { return t.text; }).join(''),
      kana: tokens.map(function (t) { return t.kana; }).join(''),
      html: tokens.map(function (t) { return t.html; }).join('')
    };
  };

  U.hasKanji = function (s) {
    return /[\u4e00-\u9fff々]/.test(s);
  };

  U.clamp = function (n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  };

  U.plural = function (n, one, many) {
    return n + ' ' + (n === 1 ? one : many || one + 's');
  };

  /* "in 10 min", "tomorrow", "in 6 days" … */
  U.humanInterval = function (ms) {
    var min = Math.round(ms / 60000);
    if (min < 1) return 'now';
    if (min < 60) return min + ' min';
    var hr = Math.round(min / 60);
    if (hr < 24) return hr + ' hr';
    var days = Math.round(hr / 24);
    if (days < 31) return days + (days === 1 ? ' day' : ' days');
    var months = Math.round(days / 30.4);
    if (months < 12) return months + ' mo';
    return (Math.round((days / 365) * 10) / 10) + ' yr';
  };
})(typeof window !== 'undefined' ? window : globalThis);
