/* Japanese — the first hundred kanji (JLPT N5 level).

   KJ(character, meaning, on readings, kun readings, strokes, example words)
   On readings (borrowed from Chinese) are in katakana, kun readings (native
   Japanese) in hiragana. A dot marks where the kanji ends and the trailing
   hiragana begins: おお.きい is written 大きい.                               */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var JA = (LD.ja = LD.ja || {});

  var items = [];
  function KJ(jp, en, on, kun, strokes, ex) {
    items.push({ id: 'ja.kj.' + jp, type: 'kanji', jp: jp, en: en, on: on, kun: kun, strokes: strokes, ex: ex });
    return 'ja.kj.' + jp;
  }

  var lessons = [
    ['kj1', 'One to five', '一 二 三 四 五', [
      KJ('一', 'one', ['イチ', 'イツ'], ['ひと.つ'], 1, [['{一|いち}', 'one'], ['{一|ひと}つ', 'one thing'], ['{一人|ひとり}', 'one person']]),
      KJ('二', 'two', ['ニ'], ['ふた.つ'], 2, [['{二|に}', 'two'], ['{二|ふた}つ', 'two things'], ['{二人|ふたり}', 'two people']]),
      KJ('三', 'three', ['サン'], ['みっ.つ'], 3, [['{三|さん}', 'three'], ['{三|みっ}つ', 'three things'], ['{三月|さんがつ}', 'March']]),
      KJ('四', 'four', ['シ'], ['よん', 'よっ.つ'], 5, [['{四|よん}', 'four'], ['{四|よっ}つ', 'four things'], ['{四月|しがつ}', 'April']]),
      KJ('五', 'five', ['ゴ'], ['いつ.つ'], 4, [['{五|ご}', 'five'], ['{五|いつ}つ', 'five things'], ['{五月|ごがつ}', 'May']])
    ]],
    ['kj2', 'Six to ten', '六 七 八 九 十', [
      KJ('六', 'six', ['ロク'], ['むっ.つ'], 4, [['{六|ろく}', 'six'], ['{六|むっ}つ', 'six things'], ['{六月|ろくがつ}', 'June']]),
      KJ('七', 'seven', ['シチ'], ['なな', 'なな.つ'], 2, [['{七|なな}', 'seven'], ['{七|なな}つ', 'seven things'], ['{七月|しちがつ}', 'July']]),
      KJ('八', 'eight', ['ハチ'], ['やっ.つ'], 2, [['{八|はち}', 'eight'], ['{八|やっ}つ', 'eight things'], ['{八月|はちがつ}', 'August']]),
      KJ('九', 'nine', ['キュウ', 'ク'], ['ここの.つ'], 2, [['{九|きゅう}', 'nine'], ['{九|ここの}つ', 'nine things'], ['{九月|くがつ}', 'September']]),
      KJ('十', 'ten', ['ジュウ'], ['とお'], 2, [['{十|じゅう}', 'ten'], ['{十|とお}', 'ten things'], ['{十月|じゅうがつ}', 'October']])
    ]],
    ['kj3', 'Big numbers and money', '百 千 万 円', [
      KJ('百', 'hundred', ['ヒャク'], [], 6, [['{百|ひゃく}', 'hundred'], ['{三百|さんびゃく}', 'three hundred']]),
      KJ('千', 'thousand', ['セン'], ['ち'], 3, [['{千|せん}', 'thousand'], ['{三千|さんぜん}', 'three thousand']]),
      KJ('万', 'ten thousand', ['マン', 'バン'], [], 3, [['{一万|いちまん}', 'ten thousand'], ['{百万|ひゃくまん}', 'one million']]),
      KJ('円', 'yen; circle', ['エン'], ['まる.い'], 4, [['{円|えん}', 'yen'], ['{百円|ひゃくえん}', '100 yen']])
    ]],
    ['kj4', 'Days of the week', '日 月 火 水 木 金 土', [
      KJ('日', 'day; sun', ['ニチ', 'ジツ'], ['ひ', 'か'], 4, [['{日本|にほん}', 'Japan'], ['{日曜日|にちようび}', 'Sunday'], ['{毎日|まいにち}', 'every day']]),
      KJ('月', 'month; moon', ['ゲツ', 'ガツ'], ['つき'], 4, [['{月|つき}', 'moon'], ['{月曜日|げつようび}', 'Monday'], ['{一月|いちがつ}', 'January']]),
      KJ('火', 'fire', ['カ'], ['ひ'], 4, [['{火|ひ}', 'fire'], ['{火曜日|かようび}', 'Tuesday']]),
      KJ('水', 'water', ['スイ'], ['みず'], 4, [['{水|みず}', 'water'], ['{水曜日|すいようび}', 'Wednesday']]),
      KJ('木', 'tree; wood', ['モク', 'ボク'], ['き'], 4, [['{木|き}', 'tree'], ['{木曜日|もくようび}', 'Thursday']]),
      KJ('金', 'gold; money', ['キン', 'コン'], ['かね'], 8, [['お{金|かね}', 'money'], ['{金曜日|きんようび}', 'Friday']]),
      KJ('土', 'earth, soil', ['ド', 'ト'], ['つち'], 3, [['{土|つち}', 'soil'], ['{土曜日|どようび}', 'Saturday']])
    ]],
    ['kj5', 'People', '人 男 女 子 父 母 友', [
      KJ('人', 'person', ['ジン', 'ニン'], ['ひと'], 2, [['{人|ひと}', 'person'], ['{日本人|にほんじん}', 'Japanese person'], ['{三人|さんにん}', 'three people']]),
      KJ('男', 'man, male', ['ダン', 'ナン'], ['おとこ'], 7, [['{男|おとこ}', 'man'], ['{男|おとこ}の{子|こ}', 'boy']]),
      KJ('女', 'woman, female', ['ジョ'], ['おんな'], 3, [['{女|おんな}', 'woman'], ['{女|おんな}の{子|こ}', 'girl']]),
      KJ('子', 'child', ['シ', 'ス'], ['こ'], 3, [['{子供|こども}', 'child'], ['{子|こ}', 'child']]),
      KJ('父', 'father', ['フ'], ['ちち'], 4, [['{父|ちち}', 'my father'], ['お{父|とう}さん', 'father (respectful)']]),
      KJ('母', 'mother', ['ボ'], ['はは'], 5, [['{母|はは}', 'my mother'], ['お{母|かあ}さん', 'mother (respectful)']]),
      KJ('友', 'friend', ['ユウ'], ['とも'], 4, [['{友達|ともだち}', 'friend']])
    ]],
    ['kj6', 'Size and position', '大 小 中 上 下 左 右', [
      KJ('大', 'big', ['ダイ', 'タイ'], ['おお.きい'], 3, [['{大|おお}きい', 'big'], ['{大学|だいがく}', 'university'], ['{大人|おとな}', 'adult']]),
      KJ('小', 'small', ['ショウ'], ['ちい.さい', 'こ'], 3, [['{小|ちい}さい', 'small'], ['{小学校|しょうがっこう}', 'elementary school']]),
      KJ('中', 'middle, inside', ['チュウ'], ['なか'], 4, [['{中|なか}', 'inside'], ['{中国|ちゅうごく}', 'China']]),
      KJ('上', 'up, above', ['ジョウ'], ['うえ', 'あ.げる'], 3, [['{上|うえ}', 'on top, above'], ['{上手|じょうず}', 'skilled']]),
      KJ('下', 'down, below', ['カ', 'ゲ'], ['した', 'さ.げる'], 3, [['{下|した}', 'under, below'], ['{地下鉄|ちかてつ}', 'subway'], ['{下手|へた}', 'unskilled']]),
      KJ('左', 'left', ['サ'], ['ひだり'], 5, [['{左|ひだり}', 'left']]),
      KJ('右', 'right', ['ウ', 'ユウ'], ['みぎ'], 5, [['{右|みぎ}', 'right']])
    ]],
    ['kj7', 'Time', '年 時 分 半 今 何 毎 間', [
      KJ('年', 'year', ['ネン'], ['とし'], 6, [['{今年|ことし}', 'this year'], ['{去年|きょねん}', 'last year'], ['{来年|らいねん}', 'next year']]),
      KJ('時', 'time, hour', ['ジ'], ['とき'], 10, [['{時間|じかん}', 'time'], ['{一時|いちじ}', 'one o’clock'], ['{時計|とけい}', 'clock']]),
      KJ('分', 'minute; part; to understand', ['フン', 'ブン'], ['わ.かる', 'わ.ける'], 4, [['{五分|ごふん}', 'five minutes'], ['{分|わ}かる', 'to understand'], ['{半分|はんぶん}', 'half']]),
      KJ('半', 'half', ['ハン'], ['なか.ば'], 5, [['{半|はん}', 'half past'], ['{半分|はんぶん}', 'half']]),
      KJ('今', 'now', ['コン', 'キン'], ['いま'], 4, [['{今|いま}', 'now'], ['{今日|きょう}', 'today'], ['{今月|こんげつ}', 'this month']]),
      KJ('何', 'what', ['カ'], ['なに', 'なん'], 7, [['{何|なに}', 'what'], ['{何時|なんじ}', 'what time']]),
      KJ('毎', 'every', ['マイ'], [], 6, [['{毎日|まいにち}', 'every day'], ['{毎週|まいしゅう}', 'every week']]),
      KJ('間', 'interval, between', ['カン', 'ケン'], ['あいだ', 'ま'], 12, [['{時間|じかん}', 'time'], ['{間|あいだ}', 'between']])
    ]],
    ['kj8', 'School', '学 生 先 校 本 語 名', [
      KJ('学', 'study, learning', ['ガク'], ['まな.ぶ'], 8, [['{学生|がくせい}', 'student'], ['{学校|がっこう}', 'school'], ['{大学|だいがく}', 'university']]),
      KJ('生', 'life, birth', ['セイ', 'ショウ'], ['い.きる', 'う.まれる', 'なま'], 5, [['{先生|せんせい}', 'teacher'], ['{学生|がくせい}', 'student'], ['{生|う}まれる', 'to be born']]),
      KJ('先', 'ahead, previous', ['セン'], ['さき'], 6, [['{先生|せんせい}', 'teacher'], ['{先週|せんしゅう}', 'last week'], ['{先|さき}', 'ahead']]),
      KJ('校', 'school', ['コウ'], [], 10, [['{学校|がっこう}', 'school'], ['{高校|こうこう}', 'high school']]),
      KJ('本', 'book; origin', ['ホン'], ['もと'], 5, [['{本|ほん}', 'book'], ['{日本|にほん}', 'Japan']]),
      KJ('語', 'language, word', ['ゴ'], ['かた.る'], 14, [['{日本語|にほんご}', 'Japanese language'], ['{英語|えいご}', 'English language']]),
      KJ('名', 'name', ['メイ', 'ミョウ'], ['な'], 6, [['{名前|なまえ}', 'name'], ['{有名|ゆうめい}', 'famous']])
    ]],
    ['kj9', 'Verbs 1', '行 来 食 飲 見', [
      KJ('行', 'go', ['コウ', 'ギョウ'], ['い.く', 'おこな.う'], 6, [['{行|い}く', 'to go'], ['{銀行|ぎんこう}', 'bank'], ['{旅行|りょこう}', 'trip']]),
      KJ('来', 'come', ['ライ'], ['く.る'], 7, [['{来|く}る', 'to come'], ['{来年|らいねん}', 'next year'], ['{来週|らいしゅう}', 'next week']]),
      KJ('食', 'eat, food', ['ショク'], ['た.べる'], 9, [['{食|た}べる', 'to eat'], ['{食|た}べ{物|もの}', 'food']]),
      KJ('飲', 'drink', ['イン'], ['の.む'], 12, [['{飲|の}む', 'to drink'], ['{飲|の}み{物|もの}', 'a drink']]),
      KJ('見', 'see', ['ケン'], ['み.る'], 7, [['{見|み}る', 'to see'], ['{見|み}せる', 'to show']])
    ]],
    ['kj10', 'Verbs 2', '聞 読 書 話 買', [
      KJ('聞', 'hear, ask', ['ブン', 'モン'], ['き.く'], 14, [['{聞|き}く', 'to listen, to ask'], ['{新聞|しんぶん}', 'newspaper']]),
      KJ('読', 'read', ['ドク'], ['よ.む'], 14, [['{読|よ}む', 'to read']]),
      KJ('書', 'write', ['ショ'], ['か.く'], 10, [['{書|か}く', 'to write'], ['{図書館|としょかん}', 'library']]),
      KJ('話', 'talk, speak', ['ワ'], ['はな.す', 'はなし'], 13, [['{話|はな}す', 'to speak'], ['{電話|でんわ}', 'telephone'], ['{話|はなし}', 'story, talk']]),
      KJ('買', 'buy', ['バイ'], ['か.う'], 12, [['{買|か}う', 'to buy'], ['{買|か}い{物|もの}', 'shopping']])
    ]],
    ['kj11', 'Nature and weather', '山 川 田 天 気 雨', [
      KJ('山', 'mountain', ['サン'], ['やま'], 3, [['{山|やま}', 'mountain'], ['{富士山|ふじさん}', 'Mount Fuji']]),
      KJ('川', 'river', ['セン'], ['かわ'], 3, [['{川|かわ}', 'river']]),
      KJ('田', 'rice field', ['デン'], ['た'], 5, [['{田|た}んぼ', 'rice paddy'], ['{田中|たなか}', 'Tanaka (a family name)']]),
      KJ('天', 'heaven, sky', ['テン'], ['あま'], 4, [['{天気|てんき}', 'weather']]),
      KJ('気', 'spirit, air', ['キ', 'ケ'], [], 6, [['{天気|てんき}', 'weather'], ['{元気|げんき}', 'well, energetic'], ['{電気|でんき}', 'electricity']]),
      KJ('雨', 'rain', ['ウ'], ['あめ'], 8, [['{雨|あめ}', 'rain']])
    ]],
    ['kj12', 'Directions', '東 西 南 北 前 後 外', [
      KJ('東', 'east', ['トウ'], ['ひがし'], 8, [['{東|ひがし}', 'east'], ['{東京|とうきょう}', 'Tokyo']]),
      KJ('西', 'west', ['セイ', 'サイ'], ['にし'], 6, [['{西|にし}', 'west']]),
      KJ('南', 'south', ['ナン'], ['みなみ'], 9, [['{南|みなみ}', 'south']]),
      KJ('北', 'north', ['ホク'], ['きた'], 5, [['{北|きた}', 'north'], ['{北海道|ほっかいどう}', 'Hokkaido']]),
      KJ('前', 'front, before', ['ゼン'], ['まえ'], 9, [['{前|まえ}', 'front, before'], ['{名前|なまえ}', 'name'], ['{午前|ごぜん}', 'a.m.']]),
      KJ('後', 'behind, after', ['ゴ', 'コウ'], ['うし.ろ', 'あと', 'のち'], 9, [['{後|うし}ろ', 'behind'], ['{午後|ごご}', 'p.m.'], ['{後|あと}で', 'later']]),
      KJ('外', 'outside', ['ガイ', 'ゲ'], ['そと', 'ほか'], 5, [['{外|そと}', 'outside'], ['{外国|がいこく}', 'foreign country']])
    ]],
    ['kj13', 'Describing', '高 安 新 古 長 白 多 少', [
      KJ('高', 'tall, expensive', ['コウ'], ['たか.い'], 10, [['{高|たか}い', 'expensive; tall'], ['{高校|こうこう}', 'high school']]),
      KJ('安', 'cheap; peaceful', ['アン'], ['やす.い'], 6, [['{安|やす}い', 'cheap']]),
      KJ('新', 'new', ['シン'], ['あたら.しい'], 13, [['{新|あたら}しい', 'new'], ['{新聞|しんぶん}', 'newspaper']]),
      KJ('古', 'old', ['コ'], ['ふる.い'], 5, [['{古|ふる}い', 'old (of things)']]),
      KJ('長', 'long; leader', ['チョウ'], ['なが.い'], 8, [['{長|なが}い', 'long'], ['{社長|しゃちょう}', 'company president']]),
      KJ('白', 'white', ['ハク', 'ビャク'], ['しろ', 'しろ.い'], 5, [['{白|しろ}い', 'white'], ['{白|しろ}', 'white (the colour)']]),
      KJ('多', 'many, much', ['タ'], ['おお.い'], 6, [['{多|おお}い', 'many, a lot']]),
      KJ('少', 'few, a little', ['ショウ'], ['すく.ない', 'すこ.し'], 4, [['{少|すこ}し', 'a little'], ['{少|すく}ない', 'few']])
    ]],
    ['kj14', 'Around town', '国 駅 店 車 電 社 会', [
      KJ('国', 'country', ['コク'], ['くに'], 8, [['{国|くに}', 'country'], ['{外国|がいこく}', 'foreign country'], ['{中国|ちゅうごく}', 'China']]),
      KJ('駅', 'station', ['エキ'], [], 14, [['{駅|えき}', 'station']]),
      KJ('店', 'shop', ['テン'], ['みせ'], 8, [['{店|みせ}', 'shop']]),
      KJ('車', 'car, vehicle', ['シャ'], ['くるま'], 7, [['{車|くるま}', 'car'], ['{電車|でんしゃ}', 'train'], ['{自転車|じてんしゃ}', 'bicycle']]),
      KJ('電', 'electricity', ['デン'], [], 13, [['{電車|でんしゃ}', 'train'], ['{電話|でんわ}', 'telephone'], ['{電気|でんき}', 'electricity']]),
      KJ('社', 'company; shrine', ['シャ'], ['やしろ'], 7, [['{会社|かいしゃ}', 'company'], ['{社長|しゃちょう}', 'company president']]),
      KJ('会', 'meet; society', ['カイ', 'エ'], ['あ.う'], 6, [['{会|あ}う', 'to meet'], ['{会社|かいしゃ}', 'company']])
    ]],
    ['kj15', 'The body', '口 目 耳 手 足', [
      KJ('口', 'mouth', ['コウ', 'ク'], ['くち'], 3, [['{口|くち}', 'mouth'], ['{出口|でぐち}', 'exit'], ['{入口|いりぐち}', 'entrance']]),
      KJ('目', 'eye', ['モク'], ['め'], 5, [['{目|め}', 'eye']]),
      KJ('耳', 'ear', ['ジ'], ['みみ'], 6, [['{耳|みみ}', 'ear']]),
      KJ('手', 'hand', ['シュ'], ['て'], 4, [['{手|て}', 'hand'], ['{上手|じょうず}', 'skilled'], ['{手紙|てがみ}', 'letter']]),
      KJ('足', 'foot, leg', ['ソク'], ['あし', 'た.りる'], 7, [['{足|あし}', 'foot, leg']])
    ]],
    ['kj16', 'In, out, rest', '出 入 休 午 言', [
      KJ('出', 'exit, go out', ['シュツ'], ['で.る', 'だ.す'], 5, [['{出|で}る', 'to go out, to leave'], ['{出口|でぐち}', 'exit'], ['{出|だ}す', 'to take out']]),
      KJ('入', 'enter', ['ニュウ'], ['はい.る', 'い.れる'], 2, [['{入|はい}る', 'to enter'], ['{入|い}れる', 'to put in'], ['{入口|いりぐち}', 'entrance']]),
      KJ('休', 'rest', ['キュウ'], ['やす.む'], 6, [['{休|やす}む', 'to rest'], ['{休|やす}み', 'holiday, break']]),
      KJ('午', 'noon', ['ゴ'], [], 4, [['{午前|ごぜん}', 'a.m.'], ['{午後|ごご}', 'p.m.']]),
      KJ('言', 'say, word', ['ゲン', 'ゴン'], ['い.う', 'こと'], 7, [['{言|い}う', 'to say'], ['{言葉|ことば}', 'word, language']])
    ]]
  ];

  JA.kanji = {
    items: items,
    unit: {
      id: 'kanji',
      title: 'Kanji',
      blurb: 'The first hundred characters. Study these alongside the other units: one kanji lesson for every few word lessons works well.',
      lessons: lessons.map(function (l, i) {
        var out = { id: 'ja.' + l[0], title: l[1], blurb: l[2], items: l[3] };
        if (i === 0) {
          out.intro = {
            title: 'How kanji work',
            paras: [
              'Kanji are characters that carry meaning. {山|やま} is “mountain”, {水|みず} is “water”. Japanese writes most nouns and the stems of verbs and adjectives in kanji, with hiragana for the grammar around them.',
              'Most kanji have more than one reading. The kun reading is the native Japanese word, usually used when the kanji stands alone: {水|みず}. The on reading came from Chinese and is usually used inside compounds: {水曜日|すいようび}, “Wednesday”.',
              'Do not try to memorise lists of readings. Learn each kanji’s meaning and one or two real words that use it; the readings come with the words.'
            ]
          };
        }
        return out;
      })
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
