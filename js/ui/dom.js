/* Lingua Dojo — small DOM toolkit: element builder, icons, dialog, toast. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var U = LD.util;
  var UI = (LD.ui = LD.ui || {});

  /* h('div.card', { onclick: fn, 'aria-label': 'x' }, child, 'text', [children]) */
  function h(spec, attrs) {
    var parts = spec.split('.');
    var el = document.createElement(parts[0] || 'div');
    if (parts.length > 1) el.className = parts.slice(1).join(' ');
    var start = 1;
    if (attrs && typeof attrs === 'object' && !attrs.nodeType && !Array.isArray(attrs)) {
      start = 2;
      for (var key in attrs) {
        var v = attrs[key];
        if (v == null || v === false) continue;
        if (key.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(key.slice(2), v);
        else if (key === 'html') el.innerHTML = v;
        else if (key === 'class') el.className += (el.className ? ' ' : '') + v;
        else if (key === 'style' && typeof v === 'object') for (var s in v) el.style.setProperty(s, v[s]);
        else if (key === 'value') el.value = v;
        else el.setAttribute(key, v === true ? '' : v);
      }
    }
    for (var i = start; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, child) {
    if (child == null || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (c) { append(el, c); }); return; }
    el.appendChild(child.nodeType ? child : document.createTextNode(String(child)));
  }
  UI.h = h;

  UI.clear = function (el) { while (el.firstChild) el.removeChild(el.firstChild); return el; };

  /* Icons: 24px stroke drawings, kept inline so the app has no image files. */
  var ICONS = {
    today: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    learn: '<path d="M4 5.5C6.5 4.5 9.5 4.6 12 6c2.5-1.4 5.5-1.5 8-.5v13c-2.5-1-5.5-.9-8 .5-2.5-1.4-5.5-1.5-8-.5z"/><path d="M12 6v13"/>',
    kana: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M12 3.5v17M3.5 12h17" stroke-dasharray="1.5 2.5"/>',
    library: '<path d="M5 4v16M9.5 4v16M14 5l4.5 14.5M3.5 20h7.5"/>',
    progress: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>',
    prefs: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    speaker: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    flame: '<path d="M12 21c3.6 0 6-2.5 6-6 0-3-2-4.600-3-7-1 1-1.500 2-1.500 3.500C12 9.500 11 6 9 4c0 3-3 5-3 10.500 0 4 2.500 6.500 6 6.500z"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.500 8.500V6a1.500 1.500 0 0 0-1.500-1.500H6A1.500 1.500 0 0 0 4.500 6v8A1.500 1.500 0 0 0 6 15.500h2.500"/>',
    redo: '<path d="M19 5v5h-5"/><path d="M19 10a7.5 7.5 0 1 0 1 6"/>',
    desktop: '<rect x="3" y="4.500" width="18" height="12" rx="1.500"/><path d="M9 20h6M12 16.500V20"/>'
  };
  UI.icon = function (name, cls) {
    var span = document.createElement('span');
    span.className = 'icon' + (cls ? ' ' + cls : '');
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
    return span;
  };

  UI.button = function (label, opts, onclick) {
    opts = opts || {};
    var b = h('button.btn' + (opts.kind ? '.btn-' + opts.kind : ''), { type: 'button', onclick: onclick, disabled: opts.disabled, 'aria-label': opts.aria, title: opts.title });
    if (opts.icon) b.appendChild(UI.icon(opts.icon));
    if (label) b.appendChild(h('span', label));
    if (opts.key) b.appendChild(h('kbd', opts.key));
    return b;
  };

  /* A speaker button that hides itself when the computer cannot speak the language. */
  UI.speakButton = function (text, lang, label) {
    if (!text || !LD.audio.available(lang)) return null;
    return h('button.speak', { type: 'button', 'aria-label': label || 'Play audio', title: 'Play audio', onclick: function (e) { e.stopPropagation(); LD.audio.speak(text, lang); } }, UI.icon('speaker'));
  };

  /* ---- toast ---- */
  var toastTimer = null;
  UI.toast = function (message) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  };

  /* ---- dialog (built on <dialog>, with a plain fallback) ---- */
  var open = [];
  UI.dialog = function (opts) {
    var dlg = h('dialog.dialog' + (opts.wide ? '.dialog-wide' : ''), { 'aria-labelledby': 'dlg-title-' + open.length });
    var body = h('div.dialog-body');
    var close = function (result) {
      if (dlg._closed) return;
      dlg._closed = true;
      open = open.filter(function (d) { return d !== dlg; });
      try { dlg.close(); } catch (e) { /* not opened as modal */ }
      if (dlg.parentNode) dlg.parentNode.removeChild(dlg);
      if (opts.onClose) opts.onClose(result);
    };
    var head = h('div.dialog-head',
      h('h2', { id: 'dlg-title-' + open.length }, opts.title || ''),
      h('button.icon-btn', { type: 'button', 'aria-label': 'Close', onclick: function () { close(); } }, UI.icon('close')));
    dlg.appendChild(head);
    dlg.appendChild(body);
    if (opts.content) append(body, typeof opts.content === 'function' ? opts.content(close) : opts.content);
    if (opts.actions) {
      var foot = h('div.dialog-foot');
      opts.actions.forEach(function (a) {
        foot.appendChild(UI.button(a.label, { kind: a.kind || 'quiet' }, function () {
          var keep = a.onclick && a.onclick(close) === false;
          if (!keep) close(a.value);
        }));
      });
      dlg.appendChild(foot);
    }
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    document.body.appendChild(dlg);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    open.push(dlg);
    return { close: close, body: body, el: dlg };
  };

  UI.dialogOpen = function () { return open.length > 0; };

  UI.confirm = function (title, message, confirmLabel, onConfirm, danger) {
    return UI.dialog({
      title: title,
      content: h('p', message),
      actions: [
        { label: 'Cancel', kind: 'quiet' },
        { label: confirmLabel, kind: danger ? 'danger' : 'primary', onclick: function () { onConfirm(); } }
      ]
    });
  };

  /* Segmented control for a small set of choices. */
  UI.segmented = function (options, value, onchange, label) {
    var wrap = h('div.segmented', { role: 'radiogroup', 'aria-label': label });
    options.forEach(function (o) {
      var b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(o.value === value), onclick: function () {
        Array.prototype.forEach.call(wrap.children, function (c) { c.setAttribute('aria-checked', 'false'); });
        b.setAttribute('aria-checked', 'true');
        onchange(o.value);
      } }, o.label);
      wrap.appendChild(b);
    });
    return wrap;
  };

  UI.toggle = function (checked, onchange, label) {
    var input = h('input', { type: 'checkbox', role: 'switch', 'aria-label': label, onchange: function () { onchange(input.checked); } });
    input.checked = !!checked;
    return h('label.switch', input, h('span.switch-track'));
  };

  UI.stageLabel = { new: 'Not started', learning: 'Learning', young: 'Familiar', mature: 'Mastered' };

  UI.posLabel = {
    n: 'noun', v1: 'う-verb', v2: 'る-verb', v3: 'irregular verb', 'adj-i': 'い-adjective', 'adj-na': 'な-adjective',
    adv: 'adverb', pron: 'pronoun', num: 'number', ctr: 'counter', expr: 'expression', sfx: 'suffix'
  };

  UI.ruby = function (src) { return U.rubyHtml(src); };
})(typeof window !== 'undefined' ? window : globalThis);
