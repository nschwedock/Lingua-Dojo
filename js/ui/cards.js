/* Lingua Dojo — how one item (a character, word, kanji, phrase or grammar
   point) is presented when it is taught, revealed or looked up. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var U = LD.util;
  var UI = LD.ui;
  var h = UI.h;

  function lang() { return LD.course.pack().ttsLang; }
  function showRomaji() { return LD.store.settings().romaji; }

  /* The practice-paper square that frames a single character. */
  UI.genko = function (glyph, size) {
    return h('div.genko' + (size ? '.genko-' + size : ''), { lang: 'ja' }, h('span', glyph));
  };

  function sayRow(html, text, cls) {
    return h('div.say-row', h('div.' + (cls || 'jp'), { lang: 'ja', html: html }), UI.speakButton(text, lang()));
  }

  function note(text) {
    return text ? h('p.note', { html: U.rubyHtml(text) }) : null;
  }

  function formsTable(item) {
    var pack = LD.course.pack();
    var forms = pack.forms ? pack.forms(item) : null;
    if (!forms) return null;
    return h('table.forms',
      h('caption', 'Forms'),
      h('tbody', forms.map(function (f) {
        return h('tr', h('th', { scope: 'row' }, f.label),
          h('td', { lang: 'ja' }, f.jp === f.kana ? f.jp : h('ruby', f.jp, h('rt', f.kana))));
      })));
  }

  function readings(label, list) {
    if (!list.length) return null;
    return h('div.reading-row', h('span.reading-label', label),
      h('span', { lang: 'ja' }, list.map(function (r, i) {
        var parts = r.split('.');
        return h('span.reading', parts[0], parts[1] ? h('span.okuri', parts[1]) : null, i < list.length - 1 ? '、' : null);
      })));
  }

  var BUILDERS = {
    kana: function (item) {
      return [
        h('div.detail-hero', UI.genko(item.jp, 'xl'), h('div.hero-side',
          h('div.romaji-xl', item.romaji),
          UI.speakButton(item.jp, lang(), 'Hear ' + item.romaji))),
        item.word ? h('div.example-word',
          h('span.label', 'As in'),
          h('span.jp', { lang: 'ja' }, item.word.jp),
          h('span.muted', LD.kana.toRomaji(item.word.jp)),
          h('span', item.word.en),
          UI.speakButton(item.word.jp, lang())) : null,
        note(item.note)
      ];
    },
    vocab: function (item) {
      return [
        sayRow(item.html, item.kana, 'jp-xl'),
        showRomaji() ? h('div.romaji', item.romaji) : null,
        h('div.meaning', item.en),
        h('div.chips', h('span.chip', UI.posLabel[item.pos] || item.pos)),
        note(item.note),
        formsTable(item)
      ];
    },
    kanji: function (item) {
      return [
        h('div.detail-hero', UI.genko(item.jp, 'xl'), h('div.hero-side',
          h('div.meaning', item.en),
          readings('On', item.on),
          readings('Kun', item.kun),
          h('div.reading-row', h('span.reading-label', 'Strokes'), h('span', String(item.strokes))))),
        h('ul.word-list', item.words.map(function (w) {
          return h('li', h('span.jp', { lang: 'ja', html: w.html }), h('span', w.en), UI.speakButton(w.kana, lang()));
        }))
      ];
    },
    phrase: function (item) {
      return [
        sayRow(item.html, item.jp, 'jp-lg'),
        h('div.meaning', item.en),
        note(item.note)
      ];
    },
    grammar: function (item) {
      return [
        h('div.grammar-head', h('div.jp-lg', { lang: 'ja' }, item.title), h('div.meaning', item.pattern)),
        h('div.prose', item.explain.map(function (p) { return h('p', { html: U.rubyHtml(p) }); })),
        item.table ? h('div.table-wrap', h('table.grid',
          h('thead', h('tr', item.table.head.map(function (c) { return h('th', { scope: 'col' }, c); }))),
          h('tbody', item.table.rows.map(function (r) {
            return h('tr', r.map(function (c) { return h('td', { lang: 'ja', html: U.rubyHtml(c) }); }));
          })))) : null,
        h('ul.example-list', item.examples.map(function (e) {
          return h('li', h('div.say-row', h('div.jp', { lang: 'ja', html: e.html }), UI.speakButton(e.jp, lang())), h('div.muted', e.en));
        }))
      ];
    }
  };

  UI.itemDetail = function (item) {
    return h('div.detail.detail-' + item.type, BUILDERS[item.type](item));
  };

  /* What to say aloud for an item. */
  UI.sayText = function (item) {
    if (item.type === 'kana') return item.jp;
    if (item.type === 'vocab') return item.kana;
    if (item.type === 'kanji') return item.words[0] ? item.words[0].kana : '';
    if (item.type === 'grammar') return item.examples[0].jp;
    return item.jp;
  };

  /* One-line summary used in lists and feedback. */
  UI.itemGist = function (item) {
    var jp = item.type === 'grammar' ? U.escapeHtml(item.title) : item.html;
    var en = item.type === 'grammar' ? item.pattern : item.en;
    return h('span.gist', h('span.jp', { lang: 'ja', html: jp }), h('span.gist-en', en));
  };

  UI.typeLabel = { kana: 'Kana', vocab: 'Word', kanji: 'Kanji', phrase: 'Phrase', grammar: 'Grammar' };
})(typeof window !== 'undefined' ? window : globalThis);
