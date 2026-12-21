/* Lingua Dojo — the study screen: lessons, reviews and drills.
   Draws the step at the front of a session, collects the answer, shows
   feedback, and hands control back to the session for what comes next. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var U = LD.util;
  var K = LD.kana;
  var SRS = LD.srs;
  var UI = LD.ui;
  var h = UI.h;
  var Study = (UI.study = {});

  var S = null; /* everything about the screen currently open */

  function lang() { return LD.course.pack().ttsLang; }
  function settings() { return LD.store.settings(); }
  function pack() { return LD.course.pack(); }
  function speak(text) { if (text) LD.audio.speak(text, lang()); }

  /* opts: { session, intro, onExit(summary) } */
  Study.open = function (opts) {
    Study.close(true);
    var rootEl = document.getElementById('study');
    S = {
      session: opts.session, onExit: opts.onExit, el: rootEl, intro: opts.intro || null,
      phase: 'ask', keys: null, primary: null
    };
    document.body.classList.add('studying');
    rootEl.hidden = false;
    UI.clear(rootEl);
    S.bar = h('div.progress-fill');
    S.count = h('span.study-count');
    S.stage = h('main.study-stage', { tabindex: '-1' });
    S.foot = h('footer.study-foot');
    rootEl.appendChild(h('header.study-top',
      h('button.icon-btn', { type: 'button', 'aria-label': 'Close', title: 'Close (Esc)', onclick: requestExit }, UI.icon('close')),
      h('div.progress', { role: 'progressbar', 'aria-label': 'Progress', 'aria-valuemin': '0', 'aria-valuemax': '100' }, S.bar),
      S.count));
    rootEl.appendChild(S.stage);
    rootEl.appendChild(S.foot);
    document.addEventListener('keydown', onKey, true);
    /* phones: shrink the screen to the area above the on-screen keyboard, so
       the answer field and the Check button stay visible while typing */
    var vv = root.visualViewport;
    if (vv) {
      S.fit = function () {
        if (!S) return;
        var covered = root.innerHeight - vv.height > 120;
        rootEl.style.height = covered ? vv.height + 'px' : '';
        rootEl.style.top = covered ? vv.offsetTop + 'px' : '';
        rootEl.style.bottom = covered ? 'auto' : '';
        rootEl.classList.toggle('keyboard-up', covered);
        if (covered) { var f = rootEl.querySelector('.answer-input'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'center' }); }
      };
      vv.addEventListener('resize', S.fit);
      vv.addEventListener('scroll', S.fit);
    }
    render();
  };

  Study.close = function (silent) {
    if (!S) return;
    document.removeEventListener('keydown', onKey, true);
    if (S.fit && root.visualViewport) {
      root.visualViewport.removeEventListener('resize', S.fit);
      root.visualViewport.removeEventListener('scroll', S.fit);
      S.el.style.height = S.el.style.top = S.el.style.bottom = '';
      S.el.classList.remove('keyboard-up');
    }
    LD.audio.stop();
    document.body.classList.remove('studying');
    S.el.hidden = true;
    UI.clear(S.el);
    var done = S.onExit;
    var summary = S.session.summary;
    S = null;
    if (!silent && done) done(summary);
  };

  Study.active = function () { return !!S; };
  /* for automated tests */
  Study._session = function () { return S ? S.session : null; };

  function requestExit() {
    if (!S) return;
    var ses = S.session;
    if (ses.mode === 'lesson' && !ses.finished && ses.answers + ses.passed > 0 && !ses.repeat) {
      UI.confirm('Leave this lesson?', 'A lesson only counts once you finish it. If you leave now you will start it again next time.', 'Leave lesson', function () { Study.close(); }, true);
    } else {
      Study.close();
    }
  }

  function setProgress() {
    var ses = S.session;
    var p = ses.finished ? 1 : ses.progress();
    S.bar.style.width = Math.round(p * 100) + '%';
    S.bar.parentNode.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    S.count.textContent = ses.finished ? '' : (ses.mode === 'lesson' ? '' : ses.remaining() + ' left');
  }

  function setFoot(children) {
    UI.clear(S.foot);
    S.foot.className = 'study-foot';
    children.forEach(function (c) { if (c) S.foot.appendChild(c); });
  }

  function primaryButton(label, fn, kind) {
    var b = UI.button(label, { kind: kind || 'primary', key: 'Enter' }, fn);
    S.primary = fn;
    return b;
  }

  /* ---- which screen? ------------------------------------------------------ */

  function render() {
    if (!S) return;
    S.keys = null;
    S.primary = null;
    S.phase = 'ask';
    UI.clear(S.stage);
    S.stage.scrollTop = 0;
    setProgress();
    var ses = S.session;
    if (S.intro) return renderIntro();
    if (ses.finished) return renderSummary();
    var step = ses.current();
    if (step.t === 'teach') return renderTeach(pack().index[step.id]);
    var ex = ses.exercise();
    var item = pack().index[ex.itemId];
    if (ex.ui === 'choice') return renderChoice(ex, item);
    if (ex.ui === 'type') return renderType(ex, item);
    if (ex.ui === 'build') return renderBuild(ex, item);
    return renderCard(ex, item);
  }

  function renderIntro() {
    var intro = S.intro;
    S.stage.appendChild(h('article.intro',
      h('p.kicker', S.session.lesson.title),
      h('h1', intro.title),
      h('div.prose', intro.paras.map(function (p) { return h('p', { html: U.rubyHtml(p) }); }))));
    setFoot([h('span.spacer'), primaryButton('Start', function () { S.intro = null; render(); })]);
  }

  function renderTeach(item) {
    var isNew = !LD.course.card(item.id);
    S.stage.appendChild(h('article.teach',
      h('p.kicker', (isNew ? 'New ' : '') + UI.typeLabel[item.type].toLowerCase()),
      UI.itemDetail(item)));
    if (settings().autoplay) speak(UI.sayText(item));
    setFoot([
      h('span.hint', LD.audio.available(lang()) ? 'Say it aloud before you continue.' : ''),
      primaryButton('Continue', function () { S.session.advance(); render(); })
    ]);
    S.keys = function (e) {
      if (e.key === ' ' || e.key.toLowerCase() === 'r') { speak(UI.sayText(item)); return true; }
    };
  }

  /* ---- prompt shared by the quiz types ------------------------------------ */

  function promptBlock(ex) {
    var p = ex.prompt;
    var box = h('div.prompt.prompt-' + p.cls);
    if (ex.listen) {
      var big = h('button.listen-btn', { type: 'button', 'aria-label': 'Play again', onclick: function () { speak(p.say); } }, UI.icon('speaker'));
      box.appendChild(big);
      box.appendChild(h('span.hint', 'Press Space to hear it again'));
    } else if (p.cls === 'glyph') {
      box.appendChild(UI.genko(p.plain || U.rubyText(stripTags(p.html)), 'lg'));
    } else {
      box.appendChild(h('div.prompt-text', { lang: p.cls === 'jp' ? 'ja' : null, html: p.html }));
    }
    if (p.sub) box.appendChild(h('div.prompt-sub', p.sub));
    if (!ex.listen && p.say && !p.sayAfter) {
      var sp = UI.speakButton(p.say, lang());
      if (sp) box.appendChild(sp);
    }
    return box;
  }
  function stripTags(html) { return String(html).replace(/<[^>]+>/g, ''); }

  function autoSayPrompt(ex) {
    var p = ex.prompt;
    if (ex.listen) { speak(p.say); return; }
    if (p.say && !p.sayAfter && settings().autoplay && ex.kind === 'jp-en') speak(p.say);
  }

  function header(ex) {
    return h('h1.instruction', ex.instruction);
  }

  /* ---- multiple choice ---------------------------------------------------- */

  function renderChoice(ex, item) {
    var longText = ex.options.some(function (o) { return stripTags(o.html).length > 22; });
    var list = h('div.options' + (longText ? '.options-list' : '') + '.options-' + ex.options[0].cls);
    var buttons = ex.options.map(function (o, i) {
      var b = h('button.option', { type: 'button', onclick: function () { choose(i); } },
        h('kbd', String(i + 1)),
        h('span.option-text', { lang: o.cls === 'en' ? null : 'ja', html: o.html }));
      list.appendChild(b);
      return b;
    });
    var promptEl = promptBlock(ex);
    S.stage.appendChild(h('article.quiz', header(ex), promptEl, list));
    setFoot([h('span.hint', 'Press 1 to 4 to answer'), h('span.spacer'),
      UI.button('I don’t know', { kind: 'quiet' }, function () { choose(-1); })]);
    autoSayPrompt(ex);

    function choose(i) {
      if (S.phase !== 'ask') return;
      var correct = i >= 0 && !!ex.options[i].correct;
      buttons.forEach(function (b, j) {
        b.disabled = true;
        if (ex.options[j].correct) b.classList.add('is-right');
        else if (j === i) b.classList.add('is-wrong');
      });
      if (ex.prompt.fill) {
        var blank = promptEl.querySelector('.blank');
        if (blank) { blank.textContent = blank.getAttribute('data-fill'); blank.classList.add('filled'); }
      }
      if (ex.listen && ex.prompt.revealHtml) {
        promptEl.appendChild(h('div.prompt-text.revealed', { lang: 'ja', html: ex.prompt.revealHtml }));
      }
      finish(ex, item, correct);
    }
    S.keys = function (e) {
      if (S.phase !== 'ask') return false;
      var n = parseInt(e.key, 10);
      if (n >= 1 && n <= ex.options.length) { choose(n - 1); return true; }
      if (e.key === ' ' && ex.prompt.say) { speak(ex.prompt.say); return true; }
    };
  }

  /* ---- typed answer ------------------------------------------------------- */

  function renderType(ex, item) {
    var kanaMode = ex.input === 'kana';
    var input = h('input.answer-input', {
      type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false',
      lang: kanaMode ? 'ja' : 'en', 'aria-label': ex.instruction, enterkeyhint: 'done', inputmode: 'text', placeholder: kanaMode ? 'かな' : 'romaji'
    });
    var composing = false;
    input.addEventListener('compositionstart', function () { composing = true; });
    input.addEventListener('compositionend', function () { composing = false; });
    if (kanaMode) {
      input.addEventListener('input', function () {
        if (composing) return;
        var converted = K.fromRomaji(input.value, { partial: true });
        if (converted !== input.value) input.value = converted;
      });
    }
    var form = h('form.type-form', { onsubmit: function (e) { e.preventDefault(); check(false); } }, input);
    S.stage.appendChild(h('article.quiz', header(ex), promptBlock(ex), form,
      kanaMode ? h('p.hint.center', 'Type in romaji and it turns into kana. Use - for the long mark ー.') : null));
    setFoot([UI.button('I don’t know', { kind: 'quiet' }, function () { check(true); }), h('span.spacer'),
      primaryButton('Check', function () { check(false); })]);
    setTimeout(function () { if (S && input.isConnected) input.focus(); }, 30);
    autoSayPrompt(ex);

    function check(giveUp) {
      if (S.phase !== 'ask') return;
      var res = giveUp ? { correct: false } : LD.course.checkTyped(ex, input.value);
      if (res.empty) {
        input.classList.remove('shake');
        void input.offsetWidth;
        input.classList.add('shake');
        input.focus();
        return;
      }
      if (kanaMode && !giveUp) input.value = K.fromRomaji(input.value);
      input.readOnly = true;
      input.classList.add(res.correct ? 'is-right' : 'is-wrong');
      finish(ex, item, res.correct);
    }
  }

  /* ---- sentence building -------------------------------------------------- */

  function renderBuild(ex, item) {
    var placed = [];
    var line = h('div.build-line', { lang: 'ja', 'aria-label': 'Your sentence' });
    var bank = h('div.build-bank', { lang: 'ja', 'aria-label': 'Words to use' });
    var tiles = ex.tiles.map(function (t, i) {
      return h('button.tile', { type: 'button', html: t.html, onclick: function () { toggle(i); } });
    });
    var checkBtn;
    function draw() {
      UI.clear(line);
      UI.clear(bank);
      placed.forEach(function (i) { line.appendChild(tiles[i]); });
      if (!placed.length) line.appendChild(h('span.build-empty', 'Choose the words in order'));
      var n = 0;
      tiles.forEach(function (t, i) {
        if (placed.indexOf(i) !== -1) { bank.appendChild(h('span.tile.tile-ghost', { html: ex.tiles[i].html, 'aria-hidden': 'true' })); return; }
        n += 1;
        t.setAttribute('data-n', String(n));
        bank.appendChild(t);
      });
      placed.forEach(function (i) { tiles[i].removeAttribute('data-n'); });
      if (checkBtn) checkBtn.disabled = placed.length !== tiles.length;
    }
    function toggle(i) {
      if (S.phase !== 'ask') return;
      var at = placed.indexOf(i);
      if (at === -1) placed.push(i); else placed.splice(at, 1);
      draw();
      var next = bank.querySelector('button.tile');
      if (next && at === -1) next.focus();
    }
    S.stage.appendChild(h('article.quiz', header(ex), promptBlock(ex), line, bank));
    checkBtn = primaryButton('Check', check);
    setFoot([UI.button('I don’t know', { kind: 'quiet' }, function () { check(true); }), h('span.hint', 'Number keys pick a word, Backspace removes one'), h('span.spacer'), checkBtn]);
    draw();

    function check(giveUp) {
      if (S.phase !== 'ask') return;
      if (giveUp !== true && placed.length !== tiles.length) return;
      var res = giveUp === true ? { correct: false } : LD.course.checkBuild(ex, placed.map(function (i) { return ex.tiles[i].text; }));
      tiles.forEach(function (t) { t.disabled = true; });
      line.classList.add(res.correct ? 'is-right' : 'is-wrong');
      finish(ex, item, res.correct, giveUp === true ? null : 'The natural order is');
    }
    S.keys = function (e) {
      if (S.phase !== 'ask') return false;
      var n = parseInt(e.key, 10);
      if (n >= 1 && n <= 9) {
        var free = [];
        tiles.forEach(function (t, i) { if (placed.indexOf(i) === -1) free.push(i); });
        if (free[n - 1] != null) { toggle(free[n - 1]); return true; }
      }
      if (e.key === 'Backspace' && placed.length) { placed.pop(); draw(); return true; }
    };
  }

  /* ---- flashcard (self-graded review) ------------------------------------- */

  function renderCard(ex, item) {
    var front;
    if (item.type === 'kana' || item.type === 'kanji') front = UI.genko(item.jp, 'xl');
    else if (item.type === 'grammar') front = h('div.card-front', h('div.jp-lg', { lang: 'ja' }, item.title), h('div.jp', { lang: 'ja' }, item.examples[0].jp));
    else front = h('div.card-front', h('div.jp-xl', { lang: 'ja' }, item.jp));
    var holder = h('div.flashcard', front);
    S.stage.appendChild(h('article.quiz', h('h1.instruction', 'Do you remember this?'), holder));
    setFoot([h('span.spacer'), primaryButton('Show answer', reveal)]);
    S.keys = function (e) { if (S.phase === 'ask' && e.key === ' ') { reveal(); return true; } };

    function reveal() {
      if (S.phase !== 'ask') return;
      S.phase = 'grade';
      UI.clear(holder);
      holder.appendChild(UI.itemDetail(item));
      if (settings().autoplay) speak(UI.sayText(item));
      var grades = [[SRS.AGAIN, 'Forgot', 'again'], [SRS.HARD, 'Hard', 'hard'], [SRS.GOOD, 'Good', 'good'], [SRS.EASY, 'Easy', 'easy']];
      var row = h('div.grades', grades.map(function (g) {
        return h('button.grade.grade-' + g[2], { type: 'button', onclick: function () { grade(g[0]); } },
          h('kbd', String(g[0])), h('span.grade-label', g[1]), h('span.grade-when', U.humanInterval(ex.preview[g[0]])));
      }));
      setFoot([row]);
      S.foot.classList.add('study-foot-grades');
      S.primary = function () { grade(SRS.GOOD); };
      S.keys = function (e) {
        var n = parseInt(e.key, 10);
        if (n >= 1 && n <= 4) { grade(n); return true; }
        if (e.key === ' ') { grade(SRS.GOOD); return true; }
      };
    }
    function grade(g) {
      if (S.phase !== 'grade') return;
      S.phase = 'done';
      S.session.answer(g !== SRS.AGAIN, g);
      if (S.session.finished) LD.audio.chime('done');
      render();
    }
  }

  /* ---- feedback after an answer ------------------------------------------- */

  function finish(ex, item, correct, wrongLead) {
    S.phase = 'answered';
    S.keys = null;
    LD.audio.chime(correct ? 'right' : 'wrong');
    S.session.answer(correct);
    setProgress();
    var say = ex.say || (ex.prompt.sayAfter ? ex.prompt.say : '') || (ex.options ? (ex.options.filter(function (o) { return o.correct; })[0].say || '') : '');
    /* say the answer, unless the learner has just heard it as the prompt */
    var alreadyHeard = ex.listen || (ex.kind === 'jp-en' && !!ex.prompt.say);
    if (settings().autoplay && say && !alreadyHeard) speak(say);

    var body = h('div.feedback-body',
      h('strong.feedback-title', correct ? pickPraise() : 'Not quite'));
    if (!correct && ex.answerHtml) {
      body.appendChild(h('div.feedback-answer', h('span.muted', (wrongLead || 'Answer') + ': '), h('span.jp', { lang: 'ja', html: ex.answerHtml })));
    }
    body.appendChild(h('div.feedback-gist', UI.itemGist(item),
      h('button.link', { type: 'button', onclick: function () { showDetail(item); } }, 'Details')));
    setFoot([body, h('span.spacer'), primaryButton('Continue', function () {
      if (S.session.finished) LD.audio.chime('done');
      render();
    })]);
    S.foot.classList.add(correct ? 'is-right' : 'is-wrong');
    S.foot.setAttribute('role', 'status');
    S.keys = function (e) {
      if (e.key === ' ' && say) { speak(say); return true; }
    };
  }

  var PRAISE = ['Correct', 'That’s right', 'Correct', 'Yes', 'Correct'];
  var praiseAt = 0;
  function pickPraise() { praiseAt = (praiseAt + 1) % PRAISE.length; return PRAISE[praiseAt]; }

  function showDetail(item) {
    UI.dialog({ title: UI.typeLabel[item.type], wide: item.type === 'grammar', content: UI.itemDetail(item) });
  }
  Study.showDetail = showDetail;

  /* ---- end of session ----------------------------------------------------- */

  function renderSummary() {
    var sum = S.session.summary;
    var p = pack();
    var accuracy = sum.answers ? Math.round((sum.correct / sum.answers) * 100) : 100;
    var title = sum.mode === 'lesson' ? (sum.repeat ? 'Practice complete' : 'Lesson complete') : sum.mode === 'review' ? 'Review complete' : 'Practice complete';
    var missed = {};
    sum.missed.forEach(function (id) { missed[id] = true; });
    var stats = [
      ['+' + sum.xp, 'XP earned'],
      [accuracy + '%', 'accuracy']
    ];
    if (sum.mode === 'lesson' && sum.learned) stats.push([String(sum.learned), sum.learned === 1 ? 'new item' : 'new items']);
    if (sum.mode === 'review') stats.push([String(sum.items.length), sum.items.length === 1 ? 'card reviewed' : 'cards reviewed']);

    var now = Date.now();
    var due = LD.course.dueIds(now).length;
    var next = LD.course.nextLesson();
    var actions = [];
    if (sum.mode === 'review' && due > 0) {
      actions.push(UI.button('Review ' + due + ' more', { kind: 'primary', key: 'Enter' }, function () { relaunch('review'); }));
      S.primary = function () { relaunch('review'); };
    } else if (next && sum.mode !== 'drill') {
      actions.push(UI.button('Next lesson: ' + next.title, { kind: 'primary', key: 'Enter' }, function () { relaunch('lesson', next.id); }));
      S.primary = function () { relaunch('lesson', next.id); };
    }
    actions.push(UI.button('Done', { kind: actions.length ? 'quiet' : 'primary', key: actions.length ? null : 'Enter' }, function () { Study.close(); }));
    if (!S.primary) S.primary = function () { Study.close(); };

    S.stage.appendChild(h('article.summary',
      h('div.stamp.stamp-lg', { 'aria-hidden': 'true', lang: 'ja' }, '済'),
      h('h1', title),
      sum.title ? h('p.muted', sum.title) : null,
      h('dl.summary-stats', stats.map(function (s) { return h('div', h('dt', s[1]), h('dd', s[0])); })),
      sum.mode === 'lesson' && !sum.repeat ? h('p.muted.center', 'These will come back for review in about ten minutes, then at growing intervals.') : null,
      h('ul.summary-items', sum.items.map(function (id) {
        var item = p.index[id];
        return h('li' + (missed[id] ? '.missed' : ''), { onclick: function () { showDetail(item); }, tabindex: '0', role: 'button',
          onkeydown: function (e) { if (e.key === 'Enter') { e.stopPropagation(); showDetail(item); } } },
          UI.icon(missed[id] ? 'redo' : 'check'), UI.itemGist(item));
      }))));
    setFoot([h('span.spacer')].concat(actions));
    S.count.textContent = '';
  }

  function relaunch(kind, id) {
    var onExit = S.onExit;
    Study.close(true);
    if (kind === 'review') LD.app.startReview(onExit); else LD.app.startLesson(id, onExit);
  }

  /* ---- keyboard ----------------------------------------------------------- */

  function onKey(e) {
    if (!S || e.metaKey || e.ctrlKey || e.altKey) return;
    if (UI.dialogOpen()) return;
    var typing = e.target && e.target.tagName === 'INPUT';
    if (e.key === 'Escape') { e.preventDefault(); requestExit(); return; }
    if (e.key === 'Enter') {
      if (typing && S.phase === 'ask') return; /* the form submits itself */
      if (e.target && e.target.tagName === 'BUTTON' && !e.target.classList.contains('tile') && !e.target.classList.contains('option')) return;
      if (S.primary) { e.preventDefault(); S.primary(); }
      return;
    }
    if (typing && S.phase === 'ask') return;
    if (S.keys && S.keys(e)) e.preventDefault();
  }
})(typeof window !== 'undefined' ? window : globalThis);
