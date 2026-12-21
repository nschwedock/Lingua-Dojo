/* Lingua Dojo — speech and sound.
   Japanese is spoken with the voice built into the computer (Web Speech API).
   If no Japanese voice is installed, listening exercises are switched off and
   the speaker buttons hide themselves rather than failing silently. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var Audio = (LD.audio = {});

  var synth = root.speechSynthesis || null;
  var voices = {};
  var listeners = [];
  var external = null; /* a host-provided speaker: { speak(text, lang, rate) → Promise, stop() } */

  function scan() {
    if (!synth) return;
    var list = [];
    try { list = synth.getVoices() || []; } catch (e) { list = []; }
    var before = Object.keys(voices).length;
    voices = {};
    list.forEach(function (v) {
      var lang = String(v.lang || '').replace('_', '-').toLowerCase();
      var base = lang.split('-')[0];
      if (!base) return;
      (voices[base] = voices[base] || []).push(v);
    });
    if (Object.keys(voices).length !== before) listeners.forEach(function (fn) { fn(); });
  }

  if (synth) {
    scan();
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', scan);
    else synth.onvoiceschanged = scan;
    /* some browsers fill the list late and never fire the event */
    setTimeout(scan, 300);
    setTimeout(scan, 1500);
  }

  Audio.onChange = function (fn) { listeners.push(fn); };

  Audio.setExternal = function (speaker) {
    external = speaker;
    listeners.forEach(function (fn) { fn(); });
  };

  /* Can we speak this language (e.g. "ja-JP")? */
  Audio.available = function (lang) {
    if (external) return true;
    var base = String(lang || '').toLowerCase().split('-')[0];
    return !!(voices[base] && voices[base].length);
  };

  function bestVoice(lang) {
    var base = String(lang || '').toLowerCase().split('-')[0];
    var list = voices[base] || [];
    if (!list.length) return null;
    var pref = (LD.store && LD.store.get().settings.voice) || '';
    var named = list.filter(function (v) { return v.name === pref; })[0];
    if (named) return named;
    /* prefer natural / online voices when the system offers them, then local ones */
    var scored = list.map(function (v) {
      var s = 0;
      if (/natural|neural|premium|enhanced|siri/i.test(v.name)) s += 3;
      if (/google|microsoft|kyoko|o-ren|nanami|keita/i.test(v.name)) s += 1;
      if (v.localService) s += 1;
      return { v: v, s: s };
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored[0].v;
  }

  Audio.voices = function (lang) {
    var base = String(lang || '').toLowerCase().split('-')[0];
    return (voices[base] || []).map(function (v) { return v.name; });
  };

  Audio.speak = function (text, lang, rate) {
    if (!text) return;
    var r = rate || (LD.store ? LD.store.settings().speechRate : 0.9);
    if (external) {
      try { var p = external.speak(text, lang, r); if (p && p.catch) p.catch(function () {}); } catch (e) { /* ignore */ }
      return;
    }
    if (!synth || !Audio.available(lang)) return;
    try {
      synth.cancel();
      var u = new root.SpeechSynthesisUtterance(text);
      var v = bestVoice(lang);
      if (v) u.voice = v;
      u.lang = (v && v.lang) || lang;
      u.rate = r;
      synth.speak(u);
    } catch (e2) { /* speech is a convenience; never let it break a lesson */ }
  };

  Audio.stop = function () {
    try { if (external && external.stop) external.stop(); if (synth) synth.cancel(); } catch (e) { /* ignore */ }
  };

  /* ---- answer chimes (synthesised, so there are no sound files to ship) ---- */
  var ctx = null;
  function tone(freq, start, dur, gain) {
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, ctx.currentTime + start);
    g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(ctx.currentTime + start);
    o.stop(ctx.currentTime + start + dur + 0.02);
  }

  Audio.chime = function (kind) {
    if (LD.store && !LD.store.settings().sound) return;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = ctx || new AC();
      if (ctx.state === 'suspended') ctx.resume();
      if (kind === 'right') { tone(659.25, 0, 0.14, 0.08); tone(987.77, 0.09, 0.22, 0.08); }
      else if (kind === 'wrong') { tone(220, 0, 0.22, 0.07); tone(196, 0.1, 0.26, 0.06); }
      else if (kind === 'done') { tone(523.25, 0, 0.18, 0.07); tone(659.25, 0.12, 0.18, 0.07); tone(783.99, 0.24, 0.36, 0.08); }
    } catch (e) { /* ignore */ }
  };
})(typeof window !== 'undefined' ? window : globalThis);
