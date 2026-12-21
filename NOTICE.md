# Third-party material

## Stroke-order data: KanjiVG

`js/lang/ja/strokes.js` is generated from [KanjiVG](https://kanjivg.tagaini.net),
copyright © Ulrich Apel, and is used and shared under the
[Creative Commons Attribution-Share Alike 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
licence. The file contains the stroke paths for the kana and kanji taught in
the course, unmodified apart from being collected into one file.
`tools/make-strokes.js` regenerates it.

## Typefaces

When online, the app loads two typefaces from Google Fonts. Neither is stored
in this repository. Offline, it falls back to the Japanese fonts installed on
the computer.

- [Klee One](https://fonts.google.com/specimen/Klee+One), © The Klee Project Authors, SIL Open Font License 1.1
- [Zen Kaku Gothic New](https://fonts.google.com/specimen/Zen+Kaku+Gothic+New), © The Zen Project Authors, SIL Open Font License 1.1

## Reference data used for checking

The readings, word classes and stroke counts in the course were written by
hand and then cross-checked against JMdict and KANJIDIC2 (© Electronic
Dictionary Research and Development Group, CC BY-SA 4.0). No dictionary data
is included in this repository.
