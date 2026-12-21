/* Japanese — hiragana and katakana.
   Each row lists the hiragana; katakana and romaji are derived from it, so a
   character is only ever written down once. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var K = LD.kana;
  var JA = (LD.ja = LD.ja || {});

  /* [row id, row label, characters, chart kind] */
  var ROWS = [
    ['a', 'Vowels', 'あいうえお', 'basic'],
    ['k', 'K row', 'かきくけこ', 'basic'],
    ['s', 'S row', 'さしすせそ', 'basic'],
    ['t', 'T row', 'たちつてと', 'basic'],
    ['n', 'N row', 'なにぬねの', 'basic'],
    ['h', 'H row', 'はひふへほ', 'basic'],
    ['m', 'M row', 'まみむめも', 'basic'],
    ['y', 'Y row', 'や　ゆ　よ', 'basic'],
    ['r', 'R row', 'らりるれろ', 'basic'],
    ['w', 'W row', 'わ　　　を', 'basic'],
    ['nn', 'ん', 'ん', 'basic'],
    ['g', 'G row', 'がぎぐげご', 'voiced'],
    ['z', 'Z row', 'ざじずぜぞ', 'voiced'],
    ['d', 'D row', 'だぢづでど', 'voiced'],
    ['b', 'B row', 'ばびぶべぼ', 'voiced'],
    ['p', 'P row', 'ぱぴぷぺぽ', 'voiced'],
    ['ky', 'KY', ['きゃ', 'きゅ', 'きょ'], 'combo'],
    ['sh', 'SH', ['しゃ', 'しゅ', 'しょ'], 'combo'],
    ['ch', 'CH', ['ちゃ', 'ちゅ', 'ちょ'], 'combo'],
    ['ny', 'NY', ['にゃ', 'にゅ', 'にょ'], 'combo'],
    ['hy', 'HY', ['ひゃ', 'ひゅ', 'ひょ'], 'combo'],
    ['my', 'MY', ['みゃ', 'みゅ', 'みょ'], 'combo'],
    ['ry', 'RY', ['りゃ', 'りゅ', 'りょ'], 'combo'],
    ['gy', 'GY', ['ぎゃ', 'ぎゅ', 'ぎょ'], 'combo'],
    ['j', 'J', ['じゃ', 'じゅ', 'じょ'], 'combo'],
    ['by', 'BY', ['びゃ', 'びゅ', 'びょ'], 'combo'],
    ['py', 'PY', ['ぴゃ', 'ぴゅ', 'ぴょ'], 'combo']
  ];

  /* Ids use the typing spelling where Hepburn would collide (ぢ = di, づ = du, を = wo). */
  var ID_KEY = { 'ぢ': 'di', 'づ': 'du', 'を': 'wo' };
  /* Characters whose sound is shared with a more common one: quizzed by reading only. */
  var AMBIGUOUS = { 'ぢ': true, 'づ': true, 'を': true };

  /* A word that uses each basic character: [word, meaning] */
  var HIRA_WORDS = {
    'あ': ['あめ', 'rain'], 'い': ['いぬ', 'dog'], 'う': ['うみ', 'sea'], 'え': ['えき', 'station'], 'お': ['おちゃ', 'tea'],
    'か': ['かさ', 'umbrella'], 'き': ['き', 'tree'], 'く': ['くつ', 'shoes'], 'け': ['けさ', 'this morning'], 'こ': ['こえ', 'voice'],
    'さ': ['さかな', 'fish'], 'し': ['しお', 'salt'], 'す': ['すし', 'sushi'], 'せ': ['せかい', 'world'], 'そ': ['そら', 'sky'],
    'た': ['たまご', 'egg'], 'ち': ['ちず', 'map'], 'つ': ['つき', 'moon'], 'て': ['て', 'hand'], 'と': ['とり', 'bird'],
    'な': ['なつ', 'summer'], 'に': ['にく', 'meat'], 'ぬ': ['ぬの', 'cloth'], 'ね': ['ねこ', 'cat'], 'の': ['のり', 'dried seaweed'],
    'は': ['はな', 'flower'], 'ひ': ['ひと', 'person'], 'ふ': ['ふね', 'boat'], 'へ': ['へや', 'room'], 'ほ': ['ほし', 'star'],
    'ま': ['まど', 'window'], 'み': ['みず', 'water'], 'む': ['むし', 'insect'], 'め': ['め', 'eye'], 'も': ['もり', 'forest'],
    'や': ['やま', 'mountain'], 'ゆ': ['ゆき', 'snow'], 'よ': ['よる', 'night'],
    'ら': ['らいねん', 'next year'], 'り': ['りんご', 'apple'], 'る': ['くるま', 'car'], 'れ': ['れきし', 'history'], 'ろ': ['ろく', 'six'],
    'わ': ['わたし', 'I, me'], 'を': ['ほんをよむ', 'to read a book'], 'ん': ['ほん', 'book']
  };
  var KATA_WORDS = {
    'ア': ['アイス', 'ice cream'], 'イ': ['インク', 'ink'], 'ウ': ['ウール', 'wool'], 'エ': ['エレベーター', 'elevator'], 'オ': ['オレンジ', 'orange'],
    'カ': ['カメラ', 'camera'], 'キ': ['キー', 'key'], 'ク': ['クラス', 'class'], 'ケ': ['ケーキ', 'cake'], 'コ': ['コーヒー', 'coffee'],
    'サ': ['サラダ', 'salad'], 'シ': ['シャツ', 'shirt'], 'ス': ['スープ', 'soup'], 'セ': ['セーター', 'sweater'], 'ソ': ['ソース', 'sauce'],
    'タ': ['タクシー', 'taxi'], 'チ': ['チーズ', 'cheese'], 'ツ': ['ツアー', 'tour'], 'テ': ['テレビ', 'television'], 'ト': ['トマト', 'tomato'],
    'ナ': ['ナイフ', 'knife'], 'ニ': ['ニュース', 'news'], 'ヌ': ['ヌードル', 'noodles'], 'ネ': ['ネクタイ', 'necktie'], 'ノ': ['ノート', 'notebook'],
    'ハ': ['ハム', 'ham'], 'ヒ': ['ヒーター', 'heater'], 'フ': ['フォーク', 'fork'], 'ヘ': ['ヘルメット', 'helmet'], 'ホ': ['ホテル', 'hotel'],
    'マ': ['マスク', 'mask'], 'ミ': ['ミルク', 'milk'], 'ム': ['ゲーム', 'game'], 'メ': ['メール', 'email'], 'モ': ['モデル', 'model'],
    'ヤ': ['タイヤ', 'tire'], 'ユ': ['ユニフォーム', 'uniform'], 'ヨ': ['ヨーグルト', 'yogurt'],
    'ラ': ['ラジオ', 'radio'], 'リ': ['リスト', 'list'], 'ル': ['ルール', 'rule'], 'レ': ['レモン', 'lemon'], 'ロ': ['ロボット', 'robot'],
    'ワ': ['ワイン', 'wine'], 'ン': ['パン', 'bread']
  };

  var NOTES = {
    'を': 'Used only as the object particle. It sounds the same as お.',
    'ヲ': 'Almost never used: the particle を is written in hiragana.',
    'ん': 'The only consonant that stands alone. It never starts a word.',
    'ぢ': 'Sounds the same as じ and is much rarer. To type it, use “di”.',
    'づ': 'Sounds the same as ず and is much rarer. To type it, use “du”.',
    'ヂ': 'Sounds the same as ジ and is very rare.',
    'ヅ': 'Sounds the same as ズ and is very rare.',
    'は': 'Read “wa” when it is the topic particle, as in わたしは.',
    'へ': 'Read “e” when it is the direction particle, as in がっこうへ.',
    'し': 'Say “shi”, not “si”.',
    'ち': 'Say “chi”, not “ti”.',
    'つ': 'Say “tsu”, as at the end of “cats”.',
    'ふ': 'Between “fu” and “hu”: blow lightly through relaxed lips.',
    'シ': 'Easy to confuse with ツ. In シ the small strokes sit on the left and the long stroke sweeps up.',
    'ツ': 'Easy to confuse with シ. In ツ the small strokes sit on top and the long stroke sweeps down.',
    'ソ': 'Easy to confuse with ン. In ソ the short stroke points down.',
    'ン': 'Easy to confuse with ソ. In ン the short stroke lies flatter and the long stroke sweeps up.'
  };

  function build(script) {
    var items = [];
    var rows = [];
    ROWS.forEach(function (row) {
      var chars = typeof row[2] === 'string' ? row[2].split('') : row[2];
      var cells = [];
      chars.forEach(function (h) {
        if (h === '　') { cells.push(null); return; }
        var jp = script === 'katakana' ? K.toKatakana(h) : h;
        var key = ID_KEY[h] || K.toRomaji(h);
        var item = {
          id: 'ja.' + (script === 'katakana' ? 'k' : 'h') + '.' + key,
          type: 'kana',
          script: script,
          jp: jp,
          romaji: K.toRomaji(h),
          group: row[0],
          kind: row[3]
        };
        if (AMBIGUOUS[h]) item.ambig = true;
        /* は and へ double as particles read “wa” and “e”; a speech engine may say either */
        if (h === 'は' || h === 'へ') item.noListen = true;
        var word = (script === 'katakana' ? KATA_WORDS : HIRA_WORDS)[jp];
        if (word) item.word = { jp: word[0], en: word[1] };
        if (NOTES[jp]) item.note = NOTES[jp];
        items.push(item);
        cells.push(item.id);
      });
      rows.push({ id: row[0], label: row[1], kind: row[3], cells: cells });
    });
    return { items: items, rows: rows };
  }

  var hira = build('hiragana');
  var kata = build('katakana');

  JA.kana = {
    hiragana: hira,
    katakana: kata,
    items: hira.items.concat(kata.items)
  };

  /* ids for a list of row ids, e.g. ids('h', ['a']) → the five vowels */
  JA.kanaIds = function (script, rowIds) {
    var set = script === 'k' ? kata : hira;
    var out = [];
    rowIds.forEach(function (rid) {
      set.rows.forEach(function (r) {
        if (r.id === rid) r.cells.forEach(function (c) { if (c) out.push(c); });
      });
    });
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
