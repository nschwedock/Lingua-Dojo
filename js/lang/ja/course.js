/* Japanese — words, phrases, grammar and the lesson path.

   How to read this file
   ---------------------
   Japanese is written once, with each reading attached to its kanji:
       {私|わたし} は {学生|がくせい} です 。
   Spaces split a sentence into the tiles used for word-order exercises.
   A token starting with * can be blanked out in a fill-in exercise; `x` lists
   the wrong choices offered for it (each must be clearly wrong in that slot).

   V(text, meaning, word class)      a word
   P(key, text, meaning, note)       a set phrase
   G(key, title, pattern, explanation paragraphs, examples, table)  a grammar point

   Word classes: n noun · v1 う-verb · v2 る-verb · v3 irregular verb ·
   adj-i · adj-na · adv · pron · num · ctr counter · expr · sfx suffix          */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var U = LD.util;
  var JA = (LD.ja = LD.ja || {});

  var items = [];

  function V(src, en, pos, extra) {
    var it = { id: 'ja.v.' + U.rubyText(src), type: 'vocab', src: src, en: en, pos: pos };
    if (extra) for (var k in extra) it[k] = extra[k];
    items.push(it);
    return it.id;
  }
  function P(key, src, en, note) {
    var it = { id: 'ja.p.' + key, type: 'phrase', src: src, en: en };
    if (note) it.note = note;
    items.push(it);
    return it.id;
  }
  function G(key, title, pattern, explain, examples, table) {
    var it = { id: 'ja.g.' + key, type: 'grammar', title: title, pattern: pattern, en: pattern, explain: explain, examples: examples };
    if (table) it.table = table;
    items.push(it);
    return it.id;
  }

  var units = [];
  function unit(id, title, blurb, lessons) {
    units.push({ id: id, title: title, blurb: blurb, lessons: lessons });
  }
  function lesson(id, title, blurb, ids, intro) {
    var l = { id: 'ja.' + id, title: title, blurb: blurb, items: ids };
    if (intro) l.intro = intro;
    return l;
  }

  /* ======================================================================
     Hiragana
     ====================================================================== */
  var h = function (rows) { return JA.kanaIds('h', rows); };
  var k = function (rows) { return JA.kanaIds('k', rows); };

  unit('hiragana', 'Hiragana', 'The first alphabet. Every Japanese sound, 46 basic characters.', [
    lesson('h1', 'The five vowels', 'あ い う え お', h(['a']), {
      title: 'How Japanese sounds work',
      paras: [
        'Japanese has five vowel sounds, always pronounced the same way: a as in “father”, i as in “machine”, u as in “flute” (lips relaxed), e as in “pet”, o as in “north”.',
        'Almost every other character is one consonant plus one of these vowels. Learn the five vowels well and the rest of the chart follows the same pattern.',
        'Tap any character to hear it. Say it aloud each time.'
      ]
    }),
    lesson('h2', 'K row', 'か き く け こ', h(['k'])),
    lesson('h3', 'S row', 'さ し す せ そ', h(['s'])),
    lesson('h4', 'T row', 'た ち つ て と', h(['t'])),
    lesson('h5', 'N row', 'な に ぬ ね の', h(['n'])),
    lesson('h6', 'H row', 'は ひ ふ へ ほ', h(['h'])),
    lesson('h7', 'M row', 'ま み む め も', h(['m'])),
    lesson('h8', 'Y row', 'や ゆ よ', h(['y'])),
    lesson('h9', 'R row', 'ら り る れ ろ', h(['r']), {
      title: 'The Japanese r',
      paras: [
        'The Japanese r is a quick tap of the tongue just behind the upper teeth, somewhere between an English r, l and d. It is the sound in the middle of “butter” in American English.'
      ]
    }),
    lesson('h10', 'わ, を and ん', 'The last three basic characters', h(['w', 'nn'])),
    lesson('h11', 'G and Z rows', 'Two small marks turn k into g and s into z', h(['g', 'z']), {
      title: 'Voiced sounds',
      paras: [
        'Two small strokes ( ゛) at the top right make a consonant voiced: k becomes g, s becomes z, t becomes d and h becomes b.',
        'A small circle ( ゜) turns the h row into p.',
        'There are no new shapes to learn here, only new sounds for shapes you already know.'
      ]
    }),
    lesson('h12', 'D row', 'だ ぢ づ で ど', h(['d'])),
    lesson('h13', 'B and P rows', 'ば び ぶ べ ぼ and ぱ ぴ ぷ ぺ ぽ', h(['b', 'p'])),
    lesson('h14', 'Combined sounds 1', 'きゃ しゃ ちゃ and friends', h(['ky', 'sh', 'ch']), {
      title: 'Combined sounds',
      paras: [
        'A character from the i column followed by a small ゃ, ゅ or ょ blends into one syllable: き + ゃ = きゃ (kya), not “ki-ya”.',
        'The small character is written about half size. Compare きや (ki-ya, two beats) with きゃ (kya, one beat).'
      ]
    }),
    lesson('h15', 'Combined sounds 2', 'にゃ ひゃ みゃ りゃ', h(['ny', 'hy', 'my', 'ry'])),
    lesson('h16', 'Combined sounds 3', 'ぎゃ じゃ びゃ ぴゃ', h(['gy', 'j', 'by', 'py'])),
    lesson('h17', 'Reading real words', 'Double consonants and long vowels', [
      V('{切手|きって}', 'postage stamp', 'n'),
      V('{雑誌|ざっし}', 'magazine', 'n'),
      V('{学校|がっこう}', 'school', 'n'),
      V('{公園|こうえん}', 'park', 'n'),
      V('{時計|とけい}', 'clock, watch', 'n'),
      V('{空気|くうき}', 'air', 'n')
    ], {
      title: 'Two rules for reading words',
      paras: [
        'A small っ doubles the consonant that follows it. Hold the consonant for one extra beat: きて (kite) is “come”, きって (kitte) is “stamp”.',
        'Vowels can be long, and length changes meaning. A long vowel is written by adding a vowel character: おばさん (obasan) is “aunt”, おばあさん (obaasan) is “grandmother”.',
        'Long o is usually written おう and long e is usually written えい: がっこう is read “gakkō”, とけい is read “tokē”.',
        'From here on, words appear the way they are really written, with kanji. The small hiragana above each kanji shows how to read it, so you can read every word already.'
      ]
    })
  ]);

  /* ======================================================================
     Katakana
     ====================================================================== */
  unit('katakana', 'Katakana', 'The same sounds in a second, angular script, used for words borrowed from other languages.', [
    lesson('k1', 'The five vowels', 'ア イ ウ エ オ', k(['a']), {
      title: 'Why a second alphabet?',
      paras: [
        'Katakana writes exactly the same sounds as hiragana. It is used for words borrowed from other languages (コーヒー, coffee), foreign names, and emphasis.',
        'The shapes are straighter and more angular. Several look like their hiragana partners: か and カ, き and キ, り and リ.'
      ]
    }),
    lesson('k2', 'K row', 'カ キ ク ケ コ', k(['k'])),
    lesson('k3', 'S row', 'サ シ ス セ ソ', k(['s'])),
    lesson('k4', 'T row', 'タ チ ツ テ ト', k(['t'])),
    lesson('k5', 'N row', 'ナ ニ ヌ ネ ノ', k(['n'])),
    lesson('k6', 'H row', 'ハ ヒ フ ヘ ホ', k(['h'])),
    lesson('k7', 'M row', 'マ ミ ム メ モ', k(['m'])),
    lesson('k8', 'Y row', 'ヤ ユ ヨ', k(['y'])),
    lesson('k9', 'R row', 'ラ リ ル レ ロ', k(['r'])),
    lesson('k10', 'ワ, ヲ and ン', 'The last three basic characters', k(['w', 'nn'])),
    lesson('k11', 'G and Z rows', 'ガ ギ グ ゲ ゴ and ザ ジ ズ ゼ ゾ', k(['g', 'z'])),
    lesson('k12', 'D row', 'ダ ヂ ヅ デ ド', k(['d'])),
    lesson('k13', 'B and P rows', 'バ ビ ブ ベ ボ and パ ピ プ ペ ポ', k(['b', 'p'])),
    lesson('k14', 'Combined sounds 1', 'キャ シャ チャ and friends', k(['ky', 'sh', 'ch'])),
    lesson('k15', 'Combined sounds 2', 'ニャ ヒャ ミャ リャ', k(['ny', 'hy', 'my', 'ry'])),
    lesson('k16', 'Combined sounds 3', 'ギャ ジャ ビャ ピャ', k(['gy', 'j', 'by', 'py'])),
    lesson('k17', 'Borrowed words', 'Long vowels with ー', [
      V('コーヒー', 'coffee', 'n'),
      V('ケーキ', 'cake', 'n'),
      V('タクシー', 'taxi', 'n'),
      V('ホテル', 'hotel', 'n'),
      V('テレビ', 'television', 'n'),
      V('レストラン', 'restaurant', 'n'),
      V('トイレ', 'toilet, restroom', 'n'),
      V('スマホ', 'smartphone', 'n')
    ], {
      title: 'Reading katakana words',
      paras: [
        'In katakana a long vowel is written with a dash: ー. コーヒー is “kōhī”, four beats: ko-o-hi-i.',
        'Borrowed words are reshaped to fit Japanese sounds, so every consonant gets a vowel: “taxi” becomes タクシー (takushī) and “hotel” becomes ホテル (hoteru).',
        'When typing, use a hyphen for the long mark: ko-hi- gives コーヒー.'
      ]
    })
  ]);

  /* ======================================================================
     First conversations
     ====================================================================== */
  unit('basics', 'First conversations', 'Greetings, introductions, numbers and time: the sentences you will use on day one.', [
    lesson('b1', 'Greetings', 'Hello, thank you, goodbye', [
      P('konnichiwa', 'こんにちは', 'Hello; good afternoon', 'The final は is read “wa”.'),
      P('ohayou', 'おはよう ございます', 'Good morning', 'With friends and family, just おはよう.'),
      P('konbanwa', 'こんばんは', 'Good evening', 'The final は is read “wa”.'),
      P('arigatou', 'ありがとう ございます', 'Thank you', 'With friends and family, just ありがとう.'),
      P('sumimasen', 'すみません', 'Excuse me; I’m sorry', 'Also used to get someone’s attention, or to thank someone for their trouble.'),
      P('sayounara', 'さようなら', 'Goodbye'),
      V('はい', 'yes', 'expr'),
      V('いいえ', 'no', 'expr')
    ]),
    lesson('b2', 'Meeting people', 'Say who you are', [
      P('hajimemashite', 'はじめまして', 'Nice to meet you', 'Said only the first time you meet someone.'),
      V('{私|わたし}', 'I, me', 'pron'),
      V('{学生|がくせい}', 'student', 'n'),
      V('{先生|せんせい}', 'teacher', 'n'),
      G('desu', 'A は B です', 'A is B',
        [
          'は marks the topic of the sentence: the thing you are talking about. As a particle it is read “wa”.',
          'です comes at the end and works like “am / is / are”. It does not change for I, you or they.',
          'Once the topic is clear it is normally left out. {学生|がくせい}です alone means “I am a student”.'
        ],
        [
          { jp: '{私|わたし} *は {学生|がくせい} です 。', en: 'I am a student.', x: ['を', 'に', 'で'] },
          { jp: '{私|わたし} は {田中|たなか} です 。', en: 'I am Tanaka.' },
          { jp: '{田中|たなか}さん は {先生|せんせい} です 。', en: 'Tanaka-san is a teacher.' }
        ]),
      V('{名前|なまえ}', 'name', 'n'),
      P('yoroshiku', 'よろしく お{願|ねが}いします', 'Pleased to meet you', 'Said at the end of an introduction. Literally “please treat me well”.')
    ]),
    lesson('b3', 'Questions and “is not”', 'Ask, answer and deny', [
      G('ka', 'か for questions', 'Is A B?',
        [
          'Add か to the end of a statement and it becomes a question. The word order does not change.',
          'A question ending in か is written with a full stop, though a question mark is common in casual writing.'
        ],
        [
          { jp: '{学生|がくせい} です *か 。', en: 'Are you a student?', x: ['は', 'を', 'に'] },
          { jp: '{田中|たなか}さん は {先生|せんせい} です か 。', en: 'Is Tanaka-san a teacher?' }
        ]),
      V('さん', 'Mr., Ms. (added to a name)', 'sfx', { note: 'Shows respect to other people, so never add it to your own name.' }),
      V('{日本|にほん}', 'Japan', 'n'),
      V('{日本人|にほんじん}', 'Japanese person', 'n'),
      G('janai', 'じゃ ありません', 'A is not B',
        [
          'The negative of です is じゃ ありません. In formal writing and speech it is では ありません (here too は is read “wa”).'
        ],
        [
          { jp: '{私|わたし} は {先生|せんせい} じゃ ありません 。', en: 'I am not a teacher.' },
          { jp: '{田中|たなか}さん は {学生|がくせい} じゃ ありません 。', en: 'Tanaka-san is not a student.' }
        ]),
      V('{友達|ともだち}', 'friend', 'n'),
      V('{誰|だれ}', 'who', 'pron'),
      P('soudesu', 'はい 、 そう です 。', 'Yes, that’s right.')
    ]),
    lesson('b4', 'This and that', 'Point at things and ask what they are', [
      V('これ', 'this one (near me)', 'pron'),
      V('それ', 'that one (near you)', 'pron'),
      V('あれ', 'that one over there', 'pron'),
      V('{何|なに}', 'what', 'pron', { note: 'Read なん before です and before counters: {何|なん}ですか.' }),
      P('korewa', 'これ は {何|なん} です か 。', 'What is this?'),
      V('{本|ほん}', 'book', 'n'),
      V('{水|みず}', 'water', 'n'),
      G('no', 'A の B', 'A’s B',
        [
          'の links two nouns. The first describes the second, most often as its owner: {私|わたし}の{本|ほん} is “my book”.',
          'It also covers “of” and “from”: {日本|にほん}の{本|ほん} is “a book from Japan”, {日本語|にほんご}の{先生|せんせい} is “a teacher of Japanese”.'
        ],
        [
          { jp: 'これ は {私|わたし} *の {本|ほん} です 。', en: 'This is my book.', x: ['を', 'に', 'で'] },
          { jp: 'それ は {先生|せんせい} の {本|ほん} です か 。', en: 'Is that the teacher’s book?' },
          { jp: '{友達|ともだち} の {名前|なまえ} は {田中|たなか} です 。', en: 'My friend’s name is Tanaka.' }
        ])
    ]),
    lesson('b5', 'This book, that cat', 'Point at a particular thing, and say “too”', [
      V('この', 'this (before a noun)', 'pron', { note: 'これ stands alone; この must be followed by a noun: この{本|ほん}.' }),
      V('その', 'that (before a noun)', 'pron'),
      V('あの', 'that over there (before a noun)', 'pron'),
      V('どれ', 'which one', 'pron'),
      V('{猫|ねこ}', 'cat', 'n'),
      V('{犬|いぬ}', 'dog', 'n'),
      V('{車|くるま}', 'car', 'n'),
      G('mo', 'も for “also”', 'A too',
        [
          'も replaces は to say that something is true of this as well.',
          'Use it right after the thing that is “also”.'
        ],
        [
          { jp: '{私|わたし} *も {学生|がくせい} です 。', en: 'I am a student too.', x: ['を', 'に', 'で'] },
          { jp: 'あれ も {私|わたし} の {車|くるま} です 。', en: 'That one over there is my car too.' },
          { jp: 'それ も {水|みず} です か 。', en: 'Is that water too?' }
        ])
    ]),
    lesson('b6', 'Numbers 1 to 10', 'Count to ten', [
      V('{一|いち}', 'one', 'num'),
      V('{二|に}', 'two', 'num'),
      V('{三|さん}', 'three', 'num'),
      V('{四|よん}', 'four', 'num', { alt: ['し'], note: 'Also read し, as in {四月|しがつ} (April). よん is the safe everyday choice.' }),
      V('{五|ご}', 'five', 'num'),
      V('{六|ろく}', 'six', 'num'),
      V('{七|なな}', 'seven', 'num', { alt: ['しち'], note: 'Also read しち, as in {七時|しちじ} (7 o’clock).' }),
      V('{八|はち}', 'eight', 'num'),
      V('{九|きゅう}', 'nine', 'num', { alt: ['く'], note: 'Also read く, as in {九時|くじ} (9 o’clock).' }),
      V('{十|じゅう}', 'ten', 'num')
    ]),
    lesson('b7', 'Big numbers and prices', 'Hundreds, thousands and yen', [
      V('{百|ひゃく}', 'hundred', 'num'),
      V('{千|せん}', 'thousand', 'num'),
      V('{一万|いちまん}', 'ten thousand', 'num'),
      V('ゼロ', 'zero', 'num'),
      V('{円|えん}', 'yen', 'n'),
      V('いくら', 'how much', 'pron'),
      P('ikura', 'これ は いくら です か 。', 'How much is this?'),
      P('korekudasai', 'これ を ください 。', 'This one, please.')
    ], {
      title: 'Building numbers',
      paras: [
        'Numbers stack like building blocks. Eleven is ten-one: {十一|じゅういち}. Twenty is two-ten: {二十|にじゅう}. Twenty-five is {二十五|にじゅうご}.',
        'Hundreds and thousands work the same way: {二百|にひゃく} is 200, {五千|ごせん} is 5,000.',
        'A few change sound to roll off the tongue: {三百|さんびゃく} (300), {六百|ろっぴゃく} (600), {八百|はっぴゃく} (800), {三千|さんぜん} (3,000), {八千|はっせん} (8,000).',
        'Japanese counts in units of ten thousand ({万|まん}), not thousands. 10,000 is {一万|いちまん} and 100,000 is {十万|じゅうまん}, “ten ten-thousands”.'
      ]
    }),
    lesson('b8', 'Telling the time', 'Hours, minutes, a.m. and p.m.', [
      V('{今|いま}', 'now', 'n'),
      V('{時|じ}', 'o’clock', 'ctr', { note: 'Added to a number: {三時|さんじ} is 3 o’clock.' }),
      V('{分|ふん}', 'minute', 'ctr', { note: 'Becomes ぷん after some numbers: {一分|いっぷん}, {三分|さんぷん}, {十分|じゅっぷん}.' }),
      V('{半|はん}', 'half past', 'n', { note: 'Comes after the hour: {三時半|さんじはん} is 3:30.' }),
      V('{午前|ごぜん}', 'a.m., morning', 'n'),
      V('{午後|ごご}', 'p.m., afternoon', 'n'),
      P('nanji', '{今|いま} {何時|なんじ} です か 。', 'What time is it now?'),
      P('sanji', '{午後|ごご} {三時半|さんじはん} です 。', 'It is 3:30 p.m.')
    ], {
      title: 'Hours that break the pattern',
      paras: [
        'Add {時|じ} to a number to say the hour: {一時|いちじ}, {二時|にじ}, {三時|さんじ}.',
        'Three hours use the other reading of the number: 4 o’clock is {四時|よじ}, 7 o’clock is {七時|しちじ}, 9 o’clock is {九時|くじ}.',
        '{午前|ごぜん} and {午後|ごご} come before the time, the opposite of English: {午前|ごぜん}{九時|くじ} is 9 a.m.'
      ]
    }),
    lesson('b9', 'Today and tomorrow', 'Days and parts of the day', [
      V('{今日|きょう}', 'today', 'n'),
      V('{明日|あした}', 'tomorrow', 'n'),
      V('{昨日|きのう}', 'yesterday', 'n'),
      V('{毎日|まいにち}', 'every day', 'n'),
      V('{朝|あさ}', 'morning', 'n'),
      V('{昼|ひる}', 'noon, daytime', 'n'),
      V('{夜|よる}', 'night, evening', 'n'),
      V('{週末|しゅうまつ}', 'weekend', 'n')
    ]),
    lesson('b10', 'Days of the week', 'Monday to Sunday', [
      V('{月曜日|げつようび}', 'Monday', 'n'),
      V('{火曜日|かようび}', 'Tuesday', 'n'),
      V('{水曜日|すいようび}', 'Wednesday', 'n'),
      V('{木曜日|もくようび}', 'Thursday', 'n'),
      V('{金曜日|きんようび}', 'Friday', 'n'),
      V('{土曜日|どようび}', 'Saturday', 'n'),
      V('{日曜日|にちようび}', 'Sunday', 'n'),
      P('nanyoubi', '{今日|きょう} は {何曜日|なんようび} です か 。', 'What day of the week is it today?')
    ], {
      title: 'Seven days, seven elements',
      paras: [
        'Each day is named after an element followed by {曜日|ようび} (“day of the week”): moon {月|げつ}, fire {火|か}, water {水|すい}, wood {木|もく}, gold {金|きん}, earth {土|ど} and sun {日|にち}.'
      ]
    }),
    lesson('b11', 'Everyday expressions', 'Small phrases that matter', [
      P('douitashimashite', 'どういたしまして', 'You’re welcome'),
      P('gomennasai', 'ごめんなさい', 'I’m sorry', 'More personal than すみません: used when you have done something wrong.'),
      P('itadakimasu', 'いただきます', 'Let’s eat (said before a meal)', 'Literally “I humbly receive”.'),
      P('gochisousama', 'ごちそうさま でした', 'Thank you for the meal (said after eating)'),
      P('oyasuminasai', 'おやすみなさい', 'Good night'),
      P('ogenkidesuka', 'お{元気|げんき} です か 。', 'How are you?'),
      P('ittekimasu', '{行|い}って きます', 'I’m off (said when leaving home)', 'Literally “I’ll go and come back”.'),
      P('tadaima', 'ただいま', 'I’m home')
    ])
  ]);

  /* ======================================================================
     Daily life
     ====================================================================== */
  unit('daily', 'Daily life', 'Verbs and the particles that hold a sentence together: eating, going places, family.', [
    lesson('d1', 'Food and drink', 'What is on the table', [
      V('{食|た}べ{物|もの}', 'food', 'n'),
      V('{飲|の}み{物|もの}', 'a drink', 'n'),
      V('ご{飯|はん}', 'cooked rice; a meal', 'n'),
      V('パン', 'bread', 'n'),
      V('{肉|にく}', 'meat', 'n'),
      V('{魚|さかな}', 'fish', 'n'),
      V('{野菜|やさい}', 'vegetables', 'n'),
      V('お{茶|ちゃ}', 'tea (green tea)', 'n')
    ]),
    lesson('d2', 'Eating and drinking', 'Your first verbs, and を', [
      V('{食|た}べる', 'to eat', 'v2'),
      V('{飲|の}む', 'to drink', 'v1'),
      G('masu', 'The ます form', 'do / will do (polite)',
        [
          'Verbs go at the end of the sentence. The ます form is polite and covers both the present habit and the future: {食|た}べます is “I eat” and “I will eat”.',
          'る-verbs drop る and add ます: {食|た}べる → {食|た}べます.',
          'う-verbs change the final u sound to i and add ます: {飲|の}む → {飲|の}みます, {買|か}う → {買|か}います, {行|い}く → {行|い}きます.',
          'Two verbs are irregular: する → します and {来|く}る → {来|き}ます.'
        ],
        [
          { jp: '{私|わたし} は {肉|にく} を {食|た}べます 。', en: 'I eat meat.' },
          { jp: '{毎日|まいにち} {水|みず} を {飲|の}みます 。', en: 'I drink water every day.' }
        ]),
      G('wo', 'を marks the object', 'do something to A',
        [
          'を comes after the thing the verb acts on: what you eat, drink, buy or read. It is pronounced “o”.',
          'The usual order is: topic は, object を, verb.'
        ],
        [
          { jp: '{私|わたし} は パン *を {食|た}べます 。', en: 'I eat bread.', x: ['に', 'へ', 'か'] },
          { jp: '{朝|あさ} お{茶|ちゃ} *を {飲|の}みます 。', en: 'I drink tea in the morning.', x: ['に', 'へ', 'か'] },
          { jp: '{明日|あした} {魚|さかな} を {買|か}います 。', en: 'I will buy fish tomorrow.' }
        ]),
      V('{買|か}う', 'to buy', 'v1'),
      V('{作|つく}る', 'to make', 'v1'),
      G('masen', 'ません', 'do not do (polite)',
        [
          'Replace ます with ません to make the polite negative: {食|た}べます → {食|た}べません.',
          'It also covers “will not”.'
        ],
        [
          { jp: '{私|わたし} は {肉|にく} を {食|た}べません 。', en: 'I do not eat meat.' },
          { jp: '{夜|よる} は コーヒー を {飲|の}みません 。', en: 'I do not drink coffee at night.' }
        ])
    ]),
    lesson('d3', 'Places', 'Where things happen', [
      V('{家|いえ}', 'house, home', 'n'),
      V('{会社|かいしゃ}', 'company, office', 'n'),
      V('{駅|えき}', 'station', 'n'),
      V('{店|みせ}', 'shop', 'n'),
      V('{病院|びょういん}', 'hospital', 'n'),
      V('{銀行|ぎんこう}', 'bank', 'n'),
      V('{図書館|としょかん}', 'library', 'n'),
      V('どこ', 'where', 'pron')
    ]),
    lesson('d4', 'Going places', 'に and へ, and when things happen', [
      V('{行|い}く', 'to go', 'v1'),
      V('{来|く}る', 'to come', 'v3'),
      V('{帰|かえ}る', 'to go home, to return', 'v1', { note: 'Looks like a る-verb but is an う-verb: {帰|かえ}ります.' }),
      G('ni-dest', 'に / へ for destinations', 'go to A',
        [
          'に marks where a movement ends up. With {行|い}く, {来|く}る and {帰|かえ}る you can also use へ, read “e”, which stresses the direction.',
          'Either is correct in everyday sentences such as these.'
        ],
        [
          { jp: '{私|わたし} は {学校|がっこう} *に {行|い}きます 。', en: 'I go to school.', x: ['を', 'が', 'の'] },
          { jp: '{明日|あした} {日本|にほん} へ {行|い}きます 。', en: 'I am going to Japan tomorrow.' },
          { jp: '{今日|きょう} は {家|いえ} に {帰|かえ}ります 。', en: 'Today I am going home.' }
        ]),
      V('{起|お}きる', 'to get up', 'v2'),
      V('{寝|ね}る', 'to sleep, to go to bed', 'v2'),
      G('ni-time', 'に for points in time', 'at / on a time',
        [
          'に also marks a specific time: a clock time, a day of the week, a date.',
          'Words that are relative to now do not take に: {今日|きょう}, {明日|あした}, {毎日|まいにち}, {今|いま}.'
        ],
        [
          { jp: '{七時|しちじ} *に {起|お}きます 。', en: 'I get up at seven.', x: ['を', 'へ', 'の'] },
          { jp: '{日曜日|にちようび} に {日本|にほん} に {行|い}きます 。', en: 'I am going to Japan on Sunday.' },
          { jp: '{毎日|まいにち} {十一時|じゅういちじ} に {寝|ね}ます 。', en: 'I go to bed at eleven every day.' }
        ])
    ]),
    lesson('d5', 'Doing things', 'More verbs, and で for where and how', [
      V('する', 'to do', 'v3'),
      V('{勉強|べんきょう}する', 'to study', 'v3'),
      V('{見|み}る', 'to see, to watch', 'v2'),
      V('{読|よ}む', 'to read', 'v1'),
      G('de', 'で for where and how', 'do something at A / by A',
        [
          'で marks the place where an action happens. Compare に, which marks where you end up or where something simply is.',
          'It also marks the means: a vehicle, a tool, a language.'
        ],
        [
          { jp: '{図書館|としょかん} *で {本|ほん} を {読|よ}みます 。', en: 'I read books at the library.', x: ['を', 'が', 'へ'] },
          { jp: '{家|いえ} で {勉強|べんきょう}します 。', en: 'I study at home.' },
          { jp: '{車|くるま} で {会社|かいしゃ} に {行|い}きます 。', en: 'I go to the office by car.' }
        ]),
      V('{聞|き}く', 'to listen, to ask', 'v1'),
      V('{書|か}く', 'to write', 'v1'),
      V('{話|はな}す', 'to speak, to talk', 'v1')
    ]),
    lesson('d6', 'Family', 'Talking about your own family', [
      V('{家族|かぞく}', 'family', 'n'),
      V('{父|ちち}', 'father (my own)', 'n'),
      V('{母|はは}', 'mother (my own)', 'n'),
      V('{兄|あに}', 'older brother (my own)', 'n'),
      V('{姉|あね}', 'older sister (my own)', 'n'),
      V('{弟|おとうと}', 'younger brother', 'n'),
      V('{妹|いもうと}', 'younger sister', 'n'),
      V('{子供|こども}', 'child', 'n')
    ], {
      title: 'My family, your family',
      paras: [
        'Japanese uses plain words for your own family and respectful ones for someone else’s. Your own father is {父|ちち}; someone else’s is お{父|とう}さん. Your own mother is {母|はは}; someone else’s is お{母|かあ}さん.',
        'This lesson teaches the words for your own family. You will meet the respectful set in the kanji lessons.'
      ]
    }),
    lesson('d7', 'There is, there are', 'あります for things, います for living things', [
      V('ある', 'to exist, to be (things)', 'v1'),
      V('いる', 'to exist, to be (people, animals)', 'v2'),
      G('ga-aru', 'が あります / います', 'there is A',
        [
          'Japanese has two verbs for “there is”. あります is for things and plants. います is for people and animals.',
          'The thing that exists is marked with が.',
          'The same pattern says what you have: {兄|あに}が います is “I have an older brother”.'
        ],
        [
          { jp: '{猫|ねこ} *が います 。', en: 'There is a cat.', x: ['を', 'に', 'で'] },
          { jp: '{机|つくえ} の {上|うえ} に {本|ほん} *が あります 。', en: 'There is a book on the desk.', x: ['を', 'へ', 'で'] },
          { jp: '{私|わたし} は {兄|あに} が います 。', en: 'I have an older brother.' }
        ]),
      V('{机|つくえ}', 'desk', 'n'),
      V('{上|うえ}', 'on top, above', 'n'),
      V('{下|した}', 'under, below', 'n'),
      V('{中|なか}', 'inside', 'n'),
      G('ni-loc', 'に for where something is', 'A is in / at B',
        [
          'With あります and います, に marks the place where something is.',
          'Position words are nouns joined with の: {机|つくえ}の{上|うえ} is “the top of the desk”, that is, “on the desk”.'
        ],
        [
          { jp: '{猫|ねこ} は {家|いえ} の {中|なか} *に います 。', en: 'The cat is inside the house.', x: ['を', 'へ', 'と'] },
          { jp: '{本|ほん} は {机|つくえ} の {上|うえ} に あります 。', en: 'The book is on the desk.' },
          { jp: '{犬|いぬ} は {車|くるま} の {下|した} に います 。', en: 'The dog is under the car.' }
        ])
    ]),
    lesson('d8', 'Finding your way', 'Left, right, next to, and asking where', [
      V('{前|まえ}', 'front, before', 'n'),
      V('{後|うし}ろ', 'behind, back', 'n'),
      V('{隣|となり}', 'next to, next door', 'n'),
      V('{近|ちか}く', 'nearby', 'n'),
      V('{右|みぎ}', 'right (side)', 'n'),
      V('{左|ひだり}', 'left (side)', 'n'),
      P('toire', 'トイレ は どこ です か 。', 'Where is the toilet?'),
      P('ekinomae', '{銀行|ぎんこう} は {駅|えき} の {前|まえ} に あります 。', 'The bank is in front of the station.')
    ]),
    lesson('d9', 'Getting around', 'Transport, and from … to', [
      V('{電車|でんしゃ}', 'train', 'n'),
      V('バス', 'bus', 'n'),
      V('{自転車|じてんしゃ}', 'bicycle', 'n'),
      V('{飛行機|ひこうき}', 'airplane', 'n'),
      V('{歩|ある}く', 'to walk', 'v1'),
      V('{乗|の}る', 'to ride, to get on', 'v1', { note: 'The vehicle takes に: {電車|でんしゃ}に{乗|の}ります.' }),
      V('{働|はたら}く', 'to work', 'v1'),
      G('kara-made', 'から and まで', 'from A to B',
        [
          'から marks a starting point and まで an end point. Both work for places and for times.',
          'You can use either one alone: {九時|くじ}から is “from nine”.'
        ],
        [
          { jp: '{家|いえ} *から {駅|えき} まで {歩|ある}きます 。', en: 'I walk from home to the station.', x: ['を', 'が', 'も'] },
          { jp: '{九時|くじ} から {五時|ごじ} まで {働|はたら}きます 。', en: 'I work from nine to five.' },
          { jp: '{駅|えき} まで バス に {乗|の}ります 。', en: 'I take the bus to the station.' }
        ])
    ])
  ]);

  /* ======================================================================
     Describing things
     ====================================================================== */
  unit('describing', 'Describing things', 'Adjectives, likes and dislikes, the past tense and the weather.', [
    lesson('a1', 'Big and small', 'い-adjectives', [
      V('{大|おお}きい', 'big', 'adj-i'),
      V('{小|ちい}さい', 'small', 'adj-i'),
      V('{新|あたら}しい', 'new', 'adj-i'),
      V('{古|ふる}い', 'old (of things)', 'adj-i'),
      G('adj-i', 'い-adjectives', 'A is big / a big A',
        [
          'Adjectives that end in い go straight in front of a noun: {大|おお}きい{犬|いぬ}, “a big dog”.',
          'At the end of a sentence, add です to be polite: {大|おお}きいです.',
          'To make the negative, change the final い to くない: {高|たか}い → {高|たか}くない. The one exception is いい (good), which becomes よくない.'
        ],
        [
          { jp: 'この {本|ほん} は {新|あたら}しい です 。', en: 'This book is new.' },
          { jp: '{大|おお}きい {犬|いぬ} が います 。', en: 'There is a big dog.' },
          { jp: 'この {車|くるま} は {高|たか}くない です 。', en: 'This car is not expensive.' }
        ]),
      V('いい', 'good', 'adj-i'),
      V('{悪|わる}い', 'bad', 'adj-i'),
      V('{高|たか}い', 'expensive; tall, high', 'adj-i'),
      V('{安|やす}い', 'cheap', 'adj-i')
    ]),
    lesson('a2', 'Hot, cold, fun', 'More い-adjectives', [
      V('おいしい', 'delicious', 'adj-i'),
      V('{暑|あつ}い', 'hot (weather)', 'adj-i'),
      V('{寒|さむ}い', 'cold (weather)', 'adj-i'),
      V('{楽|たの}しい', 'fun, enjoyable', 'adj-i'),
      V('{難|むずか}しい', 'difficult', 'adj-i'),
      V('{面白|おもしろ}い', 'interesting, funny', 'adj-i'),
      V('{忙|いそが}しい', 'busy', 'adj-i'),
      V('{近|ちか}い', 'near, close', 'adj-i'),
      V('{遠|とお}い', 'far', 'adj-i')
    ]),
    lesson('a3', 'Likes and dislikes', 'Say what you like and what you are good at', [
      V('{好|す}き', 'liked; to like', 'adj-na'),
      V('{嫌|きら}い', 'disliked; to dislike', 'adj-na'),
      G('suki', 'A が 好き です', 'I like A',
        [
          'In Japanese “like” is an adjective, not a verb. The sentence says “A is liked”, so the thing you like takes が, not を.',
          'The same pattern works with {嫌|きら}い (dislike), {上手|じょうず} (good at) and {下手|へた} (bad at).'
        ],
        [
          { jp: '{私|わたし} は {猫|ねこ} *が {好|す}き です 。', en: 'I like cats.', x: ['に', 'で', 'へ'] },
          { jp: '{魚|さかな} が {好|す}き じゃ ありません 。', en: 'I do not like fish.' },
          { jp: '{田中|たなか}さん は スポーツ が {上手|じょうず} です 。', en: 'Tanaka-san is good at sports.' }
        ]),
      V('{上手|じょうず}', 'good at, skilled', 'adj-na'),
      V('{下手|へた}', 'bad at, unskilled', 'adj-na'),
      V('{音楽|おんがく}', 'music', 'n'),
      V('{映画|えいが}', 'movie', 'n'),
      V('スポーツ', 'sports', 'n')
    ]),
    lesson('a4', 'Quiet, famous, convenient', 'な-adjectives', [
      V('{元気|げんき}', 'well, energetic', 'adj-na'),
      V('{静|しず}か', 'quiet', 'adj-na'),
      V('きれい', 'pretty; clean', 'adj-na', { note: 'Ends in い but is a な-adjective: きれいな{町|まち}.' }),
      V('{有名|ゆうめい}', 'famous', 'adj-na'),
      G('adj-na', 'な-adjectives', 'a quiet A',
        [
          'The second kind of adjective needs な when it comes before a noun: {静|しず}かな{町|まち}, “a quiet town”.',
          'At the end of a sentence there is no な: {静|しず}かです.',
          'The negative works like a noun: {静|しず}かじゃ ありません.'
        ],
        [
          { jp: 'この {町|まち} は {静|しず}か です 。', en: 'This town is quiet.' },
          { jp: 'これ は {有名|ゆうめい} *な {本|ほん} です 。', en: 'This is a famous book.', x: ['い', 'の', 'を'] },
          { jp: 'この {駅|えき} は {便利|べんり} じゃ ありません 。', en: 'This station is not convenient.' }
        ]),
      V('{町|まち}', 'town', 'n'),
      V('{便利|べんり}', 'convenient', 'adj-na'),
      V('{暇|ひま}', 'free (not busy)', 'adj-na'),
      V('{大丈夫|だいじょうぶ}', 'all right, OK', 'adj-na')
    ]),
    lesson('a5', 'Yesterday', 'The past tense', [
      G('mashita', 'ました and ませんでした', 'did / did not do',
        [
          'The polite past replaces ます with ました: {食|た}べます → {食|た}べました.',
          'The past negative replaces ません with ませんでした: {食|た}べませんでした, “did not eat”.'
        ],
        [
          { jp: '{昨日|きのう} {映画|えいが} を {見|み}ました 。', en: 'I watched a movie yesterday.' },
          { jp: '{今日|きょう} は {朝|あさ}ご{飯|はん} を {食|た}べませんでした 。', en: 'I did not eat breakfast today.' },
          { jp: '{先週|せんしゅう} {日本|にほん} に {行|い}きました 。', en: 'I went to Japan last week.' }
        ]),
      V('{朝|あさ}ご{飯|はん}', 'breakfast', 'n'),
      V('{昼|ひる}ご{飯|はん}', 'lunch', 'n'),
      V('{晩|ばん}ご{飯|はん}', 'dinner', 'n'),
      G('deshita', 'でした', 'A was B',
        [
          'The past of です is でした.',
          'The past negative is じゃ ありませんでした.'
        ],
        [
          { jp: '{昨日|きのう} は {日曜日|にちようび} でした 。', en: 'Yesterday was Sunday.' },
          { jp: '{父|ちち} は {先生|せんせい} でした 。', en: 'My father was a teacher.' },
          { jp: '{昨日|きのう} は {暇|ひま} じゃ ありませんでした 。', en: 'I was not free yesterday.' }
        ]),
      V('{先週|せんしゅう}', 'last week', 'n'),
      V('{去年|きょねん}', 'last year', 'n'),
      G('adj-past', 'かった', 'A was big',
        [
          'い-adjectives have their own past tense. Change the final い to かった: {寒|さむ}い → {寒|さむ}かった. Keep です for politeness, but do not change it to でした.',
          'The past negative changes くない to くなかった: {寒|さむ}くなかった.',
          'いい is irregular again: よかった, “was good”.'
        ],
        [
          { jp: '{映画|えいが} は {面白|おもしろ}かった です 。', en: 'The movie was interesting.' },
          { jp: '{昨日|きのう} は {寒|さむ}くなかった です 。', en: 'Yesterday was not cold.' },
          { jp: '{晩|ばん}ご{飯|はん} は おいしかった です 。', en: 'Dinner was delicious.' }
        ])
    ]),
    lesson('a6', 'Weather and seasons', 'Small talk, Japanese style', [
      V('{天気|てんき}', 'weather', 'n'),
      V('{雨|あめ}', 'rain', 'n'),
      V('{雪|ゆき}', 'snow', 'n'),
      V('{晴|は}れ', 'sunny weather', 'n'),
      G('ne-yo', 'ね and よ', '…isn’t it? / …you know',
        [
          'ね at the end of a sentence asks for agreement, like “isn’t it?” It is how small talk about the weather works.',
          'よ tells the listener something they may not know, like “you know” or “I tell you”.'
        ],
        [
          { jp: '{今日|きょう} は {暑|あつ}い です ね 。', en: 'It is hot today, isn’t it?' },
          { jp: 'いい {天気|てんき} です ね 。', en: 'Nice weather, isn’t it?' },
          { jp: 'この {店|みせ} は おいしい です よ 。', en: 'This place is delicious, you know.' }
        ]),
      V('{春|はる}', 'spring', 'n'),
      V('{夏|なつ}', 'summer', 'n'),
      V('{秋|あき}', 'autumn', 'n'),
      V('{冬|ふゆ}', 'winter', 'n')
    ])
  ]);

  /* ======================================================================
     Getting things done
     ====================================================================== */
  unit('doing', 'Getting things done', 'Invite, ask, request and explain: the て-form and what it unlocks.', [
    lesson('t1', 'Shall we?', 'Invitations, and と for “with”', [
      V('{一緒|いっしょ}に', 'together', 'adv'),
      G('mashou', 'ましょう', 'let’s do',
        [
          'Replace ます with ましょう to suggest doing something together: {行|い}きます → {行|い}きましょう, “let’s go”.'
        ],
        [
          { jp: '{一緒|いっしょ}に {行|い}きましょう 。', en: 'Let’s go together.' },
          { jp: '{昼|ひる}ご{飯|はん} を {食|た}べましょう 。', en: 'Let’s eat lunch.' }
        ]),
      G('masenka', 'ませんか', 'won’t you…? / would you like to…?',
        [
          'A negative question is a polite invitation. It leaves the other person room to say no.',
          'It is softer than ましょう, so use it when you are not sure the other person will agree.'
        ],
        [
          { jp: 'コーヒー を {飲|の}みません か 。', en: 'Would you like to have some coffee?' },
          { jp: '{週末|しゅうまつ} {一緒|いっしょ}に {映画|えいが} を {見|み}ません か 。', en: 'Would you like to watch a movie together this weekend?' }
        ]),
      G('to', 'と for “with” and “and”', 'with A / A and B',
        [
          'と after a person means “together with”.',
          'Between two nouns it means “and”. It only joins nouns, never sentences.'
        ],
        [
          { jp: '{友達|ともだち} *と {映画|えいが} を {見|み}ます 。', en: 'I watch a movie with a friend.', x: ['を', 'へ', 'で'] },
          { jp: 'パン と {卵|たまご} を {買|か}います 。', en: 'I will buy bread and eggs.' },
          { jp: '{母|はは} と {話|はな}しました 。', en: 'I talked with my mother.' }
        ]),
      V('{会|あ}う', 'to meet', 'v1', { note: 'The person you meet takes に: {友達|ともだち}に{会|あ}います.' }),
      V('{遊|あそ}ぶ', 'to play, to hang out', 'v1'),
      V('{卵|たまご}', 'egg', 'n'),
      V('ちょっと', 'a little, a moment', 'adv')
    ]),
    lesson('t2', 'I want to', 'たい and ほしい', [
      G('tai', 'たい', 'want to do',
        [
          'Replace ます with たい to say what you want to do: {行|い}きます → {行|い}きたい. Add です to be polite.',
          'たい behaves like an い-adjective, so the negative is たくない: {行|い}きたくない, “do not want to go”.',
          'It is for your own wishes. Do not use it to say what someone else wants.'
        ],
        [
          { jp: '{日本|にほん} に {行|い}きたい です 。', en: 'I want to go to Japan.' },
          { jp: '{水|みず} が {飲|の}みたい です 。', en: 'I want to drink water.' },
          { jp: '{今日|きょう} は {働|はたら}きたくない です 。', en: 'I do not want to work today.' }
        ]),
      V('{旅行|りょこう}', 'trip, travel', 'n'),
      V('{休|やす}み', 'holiday, day off, break', 'n'),
      V('{休|やす}む', 'to rest, to take time off', 'v1'),
      V('ほしい', 'wanted; to want (a thing)', 'adj-i'),
      G('hoshii', 'A が ほしい です', 'I want A',
        [
          'To want a thing rather than an action, use ほしい. Like {好|す}き, it is an adjective, so the thing you want takes が.'
        ],
        [
          { jp: '{新|あたら}しい {車|くるま} *が ほしい です 。', en: 'I want a new car.', x: ['に', 'で', 'へ'] },
          { jp: '{時間|じかん} が ほしい です 。', en: 'I want time.' },
          { jp: '{古|ふる}い {車|くるま} は ほしくない です 。', en: 'I do not want an old car.' }
        ]),
      V('お{金|かね}', 'money', 'n'),
      V('{時間|じかん}', 'time', 'n')
    ]),
    lesson('t3', 'Please do this', 'The て-form and polite requests', [
      G('te-form', 'The て-form', 'the linking form of a verb',
        [
          'The て-form is the most useful verb form in Japanese. Alone it links actions in order (“I did this and then that”), and it is the base for requests, permission and “doing right now”.',
          'る-verbs simply swap る for て. う-verbs change according to their last sound, as in the table.',
          'There are three to memorise: {行|い}く → {行|い}って, する → して, {来|く}る → {来|き}て.'
        ],
        [
          { jp: '{朝|あさ} {起|お}きて 、 コーヒー を {飲|の}みます 。', en: 'I get up in the morning and drink coffee.' },
          { jp: '{家|いえ} に {帰|かえ}って 、 {晩|ばん}ご{飯|はん} を {作|つく}ります 。', en: 'I go home and make dinner.' }
        ],
        {
          head: ['Dictionary form ends in', 'Change to', 'Example'],
          rows: [
            ['る (る-verbs)', 'て', '{食|た}べる → {食|た}べて'],
            ['う, つ, る', 'って', '{買|か}う → {買|か}って, {待|ま}つ → {待|ま}って'],
            ['む, ぶ, ぬ', 'んで', '{飲|の}む → {飲|の}んで, {遊|あそ}ぶ → {遊|あそ}んで'],
            ['く', 'いて', '{書|か}く → {書|か}いて'],
            ['ぐ', 'いで', '{泳|およ}ぐ → {泳|およ}いで'],
            ['す', 'して', '{話|はな}す → {話|はな}して']
          ]
        }),
      V('{待|ま}つ', 'to wait', 'v1'),
      G('te-kudasai', 'て ください', 'please do',
        [
          'Add ください to the て-form to make a polite request.'
        ],
        [
          { jp: 'ちょっと {待|ま}って ください 。', en: 'Please wait a moment.' },
          { jp: 'ここ に {名前|なまえ} を {書|か}いて ください 。', en: 'Please write your name here.' },
          { jp: 'この {本|ほん} を {読|よ}んで ください 。', en: 'Please read this book.' }
        ]),
      V('ここ', 'here', 'pron'),
      V('そこ', 'there (near you)', 'pron'),
      V('あそこ', 'over there', 'pron'),
      V('{開|あ}ける', 'to open (something)', 'v2'),
      V('{閉|し}める', 'to close (something)', 'v2')
    ]),
    lesson('t4', 'Right now', 'ています, and asking permission', [
      G('te-iru', 'て います', 'is doing / is in a state',
        [
          'The て-form plus います describes an action in progress: {読|よ}んで います, “is reading”.',
          'It also describes a state that continues: where you live, what you know, being married. {東京|とうきょう}に{住|す}んで います is “I live in Tokyo”.',
          '“I know” is always {知|し}って います. “I do not know” is {知|し}りません.'
        ],
        [
          { jp: '{今|いま} {本|ほん} を {読|よ}んで います 。', en: 'I am reading a book now.' },
          { jp: '{雨|あめ} が {降|ふ}って います 。', en: 'It is raining.' },
          { jp: '{東京|とうきょう} に {住|す}んで います 。', en: 'I live in Tokyo.' }
        ]),
      V('{降|ふ}る', 'to fall (rain, snow)', 'v1'),
      V('{住|す}む', 'to live (in a place)', 'v1'),
      V('{東京|とうきょう}', 'Tokyo', 'n'),
      V('{知|し}る', 'to know, to find out', 'v1', { note: 'Looks like a る-verb but is an う-verb: {知|し}ります, {知|し}って.' }),
      V('{使|つか}う', 'to use', 'v1'),
      G('te-mo-ii', 'て も いい です か', 'may I…?',
        [
          'The て-form plus も いい です か asks for permission. Literally: “is it good even if I…?”',
          'To give permission, answer はい、どうぞ (“yes, go ahead”).'
        ],
        [
          { jp: '{写真|しゃしん} を {撮|と}って も いい です か 。', en: 'May I take a photo?' },
          { jp: 'ここ で {食|た}べて も いい です か 。', en: 'May I eat here?' },
          { jp: 'この {電話|でんわ} を {使|つか}って も いい です か 。', en: 'May I use this phone?' }
        ]),
      V('{写真|しゃしん}', 'photograph', 'n'),
      V('{撮|と}る', 'to take (a photo)', 'v1'),
      V('{電話|でんわ}', 'telephone', 'n')
    ]),
    lesson('t5', 'Counting things', 'One, two, three of something', [
      V('{一|ひと}つ', 'one (thing)', 'ctr'),
      V('{二|ふた}つ', 'two (things)', 'ctr'),
      V('{三|みっ}つ', 'three (things)', 'ctr'),
      V('{四|よっ}つ', 'four (things)', 'ctr'),
      V('{五|いつ}つ', 'five (things)', 'ctr'),
      V('いくつ', 'how many', 'pron'),
      V('{一人|ひとり}', 'one person; alone', 'ctr'),
      V('{二人|ふたり}', 'two people', 'ctr'),
      V('りんご', 'apple', 'n'),
      P('mittsu', 'りんご を {三|みっ}つ ください 。', 'Three apples, please.')
    ], {
      title: 'Counting in Japanese',
      paras: [
        'Japanese does not count things with bare numbers. Each number takes a counter that fits what is being counted.',
        'The most useful set is the general one, good for almost any object: {一|ひと}つ, {二|ふた}つ, {三|みっ}つ, {四|よっ}つ, {五|いつ}つ. It uses older Japanese numbers and goes up to ten.',
        'People have their own counter. One and two are irregular, {一人|ひとり} and {二人|ふたり}; from three on it is the number plus {人|にん}: {三人|さんにん}.',
        'The number comes after the thing and its particle: りんごを{三|みっ}つ, “three apples”.'
      ]
    }),
    lesson('t6', 'Because, but, and I don’t understand', 'Join sentences and rescue a conversation', [
      V('{日本語|にほんご}', 'Japanese (language)', 'n'),
      V('{英語|えいご}', 'English (language)', 'n'),
      V('{分|わ}かる', 'to understand', 'v1', { note: 'What you understand takes が: {日本語|にほんご}が{分|わ}かります.' }),
      P('wakarimasen', '{分|わ}かりません 。', 'I don’t understand.'),
      P('mouichido', 'もう {一度|いちど} お{願|ねが}いします 。', 'Once more, please.'),
      G('kara-reason', 'から for reasons', 'because A, B',
        [
          'から after a sentence gives the reason for what follows. The reason comes first, the opposite of English “because”.',
          'This is the same word as “from”: think of it as “from that fact, …”.'
        ],
        [
          { jp: '{暑|あつ}い です から 、 {水|みず} を {飲|の}みます 。', en: 'It is hot, so I will drink water.' },
          { jp: '{忙|いそが}しい です から 、 {行|い}きません 。', en: 'I am busy, so I am not going.' }
        ]),
      G('ga-but', 'が for “but”', 'A, but B',
        [
          'が at the end of a sentence joins it to the next with “but”.',
          'It is also used to soften an opening: すみませんが… “Excuse me, but…”.'
        ],
        [
          { jp: '{日本語|にほんご} は {難|むずか}しい です が 、 {楽|たの}しい です 。', en: 'Japanese is difficult, but it is fun.' },
          { jp: '{肉|にく} は {食|た}べます が 、 {魚|さかな} は {食|た}べません 。', en: 'I eat meat, but I do not eat fish.' }
        ]),
      V('どうして', 'why', 'adv')
    ])
  ]);

  /* ======================================================================
     Out and about
     ====================================================================== */
  unit('town', 'Out and about', 'Shopping, colours, clothes, health, hobbies and plans: enough to get through a day in Japan.', [
    lesson('o1', 'Shopping', 'Prices, paying, and asking for the total', [
      V('{買|か}い{物|もの}', 'shopping', 'n'),
      V('{値段|ねだん}', 'price', 'n'),
      V('{財布|さいふ}', 'wallet', 'n'),
      V('{袋|ふくろ}', 'bag, sack', 'n'),
      V('カード', 'card', 'n'),
      V('{全部|ぜんぶ}', 'all, everything', 'n'),
      V('{払|はら}う', 'to pay', 'v1'),
      P('zenbude', '{全部|ぜんぶ} で いくら です か 。', 'How much is it altogether?'),
      P('kaadode', 'カード で {払|はら}って も いい です か 。', 'May I pay by card?')
    ]),
    lesson('o2', 'Colours', 'Red, blue, and “the red one”', [
      V('{色|いろ}', 'colour', 'n'),
      V('{赤|あか}い', 'red', 'adj-i'),
      V('{青|あお}い', 'blue', 'adj-i'),
      V('{白|しろ}い', 'white', 'adj-i'),
      V('{黒|くろ}い', 'black', 'adj-i'),
      V('{黄色|きいろ}い', 'yellow', 'adj-i'),
      V('{緑|みどり}', 'green', 'n', { note: 'A noun, not an い-adjective, so it joins with の: {緑|みどり}の{車|くるま}, “a green car”.' }),
      G('no-one', 'の for “one”', 'the red one',
        [
          'After an adjective, の stands in for a noun that is already understood, like “one” in English: {赤|あか}いの is “the red one”.',
          'After a person it means “theirs”: {私|わたし}の is “mine”.'
        ],
        [
          { jp: '{赤|あか}い の を ください 。', en: 'The red one, please.' },
          { jp: '{大|おお}きい の が ほしい です 。', en: 'I want a big one.' },
          { jp: 'この {車|くるま} は {私|わたし} の です 。', en: 'This car is mine.' }
        ])
    ]),
    lesson('o3', 'Clothes', 'Wearing things, and comparing them', [
      V('{服|ふく}', 'clothes', 'n'),
      V('{靴|くつ}', 'shoes', 'n'),
      V('{帽子|ぼうし}', 'hat, cap', 'n'),
      V('シャツ', 'shirt', 'n'),
      V('{傘|かさ}', 'umbrella', 'n'),
      V('{着|き}る', 'to wear, to put on (clothes)', 'v2'),
      V('はく', 'to put on (shoes, trousers)', 'v1', { note: 'Japanese uses different verbs for the upper and lower body: シャツを{着|き}ます, {靴|くつ}をはきます.' }),
      V('{脱|ぬ}ぐ', 'to take off (clothes, shoes)', 'v1'),
      G('yori', 'A は B より', 'A is more … than B',
        [
          'より means “than”. It follows the thing you are comparing against, and the adjective does not change: there is no “-er” form.',
          'The order is: A は, B より, adjective.'
        ],
        [
          { jp: 'この {靴|くつ} は その {靴|くつ} *より {高|たか}い です 。', en: 'These shoes are more expensive than those.', x: ['を', 'に', 'へ'] },
          { jp: '{東京|とうきょう} は ここ より {暑|あつ}い です 。', en: 'Tokyo is hotter than here.' },
          { jp: '{電車|でんしゃ} は バス より {便利|べんり} です 。', en: 'The train is more convenient than the bus.' }
        ])
    ]),
    lesson('o4', 'Body and health', 'Saying what hurts, and “please don’t”', [
      V('{体|からだ}', 'body', 'n'),
      V('{頭|あたま}', 'head', 'n'),
      V('お{腹|なか}', 'stomach, belly', 'n'),
      V('{歯|は}', 'tooth', 'n'),
      V('{痛|いた}い', 'painful, sore', 'adj-i'),
      P('atama', '{頭|あたま} が {痛|いた}い です 。', 'I have a headache.', 'Literally “my head is painful”. Swap in any body part: お{腹|なか}が{痛|いた}いです.'),
      V('{薬|くすり}', 'medicine', 'n', { note: 'Medicine is “drunk” in Japanese: {薬|くすり}を{飲|の}みます.' }),
      V('{病気|びょうき}', 'illness', 'n'),
      V('{医者|いしゃ}', 'doctor', 'n'),
      G('naide', 'ないで ください', 'please do not',
        [
          'To ask someone not to do something, use the plain negative (ない form) plus で ください.',
          'る-verbs swap る for ない: {食|た}べる → {食|た}べない. う-verbs change the final u sound to a and add ない: {飲|の}む → {飲|の}まない, {撮|と}る → {撮|と}らない. A final う becomes わ: {買|か}う → {買|か}わない.',
          'The irregular ones are する → しない and {来|く}る → {来|こ}ない.'
        ],
        [
          { jp: 'ここ で {写真|しゃしん} を {撮|と}らないで ください 。', en: 'Please do not take photos here.' },
          { jp: 'この {薬|くすり} を {飲|の}まないで ください 。', en: 'Please do not take this medicine.' },
          { jp: '{窓|まど} を {開|あ}けないで ください 。', en: 'Please do not open the window.' }
        ])
    ]),
    lesson('o5', 'Free time', 'Hobbies, and turning verbs into nouns', [
      V('{趣味|しゅみ}', 'hobby', 'n'),
      V('{歌|うた}', 'song', 'n'),
      V('{歌|うた}う', 'to sing', 'v1'),
      V('{泳|およ}ぐ', 'to swim', 'v1'),
      V('{走|はし}る', 'to run', 'v1', { note: 'Looks like a る-verb but is an う-verb: {走|はし}ります, {走|はし}って.' }),
      V('{料理|りょうり}', 'cooking, cuisine', 'n'),
      V('{散歩|さんぽ}', 'a walk, a stroll', 'n'),
      V('ゲーム', 'game', 'n'),
      G('koto', 'Verb + こと', 'doing … (as a thing)',
        [
          'The dictionary form of a verb plus こと turns the action into a noun, like “-ing” in English: {読|よ}む is “to read”, {読|よ}むこと is “reading”.',
          'This lets a verb go where a noun is needed: as a hobby, or as the thing you like.'
        ],
        [
          { jp: '{私|わたし} の {趣味|しゅみ} は {本|ほん} を {読|よ}む こと です 。', en: 'My hobby is reading books.' },
          { jp: '{歌|うた}う こと が {好|す}き です 。', en: 'I like singing.' },
          { jp: '{泳|およ}ぐ こと は {楽|たの}しい です 。', en: 'Swimming is fun.' }
        ])
    ]),
    lesson('o6', 'At home', 'Rooms, furniture, and “after doing”', [
      V('{部屋|へや}', 'room', 'n'),
      V('{台所|だいどころ}', 'kitchen', 'n'),
      V('{窓|まど}', 'window', 'n'),
      V('ドア', 'door', 'n'),
      V('{椅子|いす}', 'chair', 'n'),
      V('ベッド', 'bed', 'n'),
      V('{手|て}', 'hand', 'n'),
      V('{洗|あら}う', 'to wash', 'v1'),
      V('{掃除|そうじ}する', 'to clean (a room)', 'v3'),
      G('te-kara', 'て から', 'after doing A, B',
        [
          'The て-form plus から means “after doing”. It makes the order of two actions explicit.',
          'Do not confuse it with から after a full sentence, which gives a reason.'
        ],
        [
          { jp: '{手|て} を {洗|あら}って から 、 ご{飯|はん} を {食|た}べます 。', en: 'I eat after washing my hands.' },
          { jp: '{部屋|へや} を {掃除|そうじ}して から 、 {休|やす}みます 。', en: 'After cleaning my room, I rest.' }
        ])
    ]),
    lesson('o7', 'Making plans', 'This week, next year, and what you intend to do', [
      V('{今週|こんしゅう}', 'this week', 'n'),
      V('{来週|らいしゅう}', 'next week', 'n'),
      V('{今年|ことし}', 'this year', 'n'),
      V('{来年|らいねん}', 'next year', 'n'),
      V('{誕生日|たんじょうび}', 'birthday', 'n'),
      V('{予定|よてい}', 'plan, schedule', 'n'),
      V('いつ', 'when', 'pron'),
      P('tanjoubi', '{誕生日|たんじょうび} は いつ です か 。', 'When is your birthday?'),
      G('tsumori', 'つもり です', 'intend to do',
        [
          'The dictionary form of a verb plus つもり です says what you intend to do. It is firmer than たい (“want to”) and less fixed than a plain statement.',
          'For “do not intend to”, use the ない form: {行|い}かない つもり です.'
        ],
        [
          { jp: '{来年|らいねん} {日本|にほん} に {行|い}く つもり です 。', en: 'I intend to go to Japan next year.' },
          { jp: '{週末|しゅうまつ} は {家|いえ} で {休|やす}む つもり です 。', en: 'I plan to rest at home this weekend.' },
          { jp: '{来週|らいしゅう} {新|あたら}しい {靴|くつ} を {買|か}う つもり です 。', en: 'I intend to buy new shoes next week.' }
        ])
    ])
  ]);

  JA.course = { items: items, units: units };
})(typeof window !== 'undefined' ? window : globalThis);
