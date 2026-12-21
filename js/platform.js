/* Lingua Dojo — host integration.
   The app runs anywhere a browser does. This file holds the few things that
   depend on where it is running: saving a file, and optional extras when the
   page is opened inside Claude (progress sync between devices, a spoken voice
   when the computer has no Japanese one, installing as a desktop app).
   Every extra is optional: if it is missing, the app carries on without it. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var P = (LD.platform = {});
  var UI = LD.ui;

  var host = { downloads: null, desktop: null, installState: '', sync: '' };

  /* Offer a text file to save. Resolves true if a download was started. */
  P.saveFile = function (filename, text) {
    if (host.downloads) {
      return host.downloads.save({ filename: filename, data: text }).then(function () { return true; }, function () { return false; });
    }
    return new Promise(function (resolve) {
      if (root.claude) { resolve(false); return; } /* hosted pages cannot start downloads themselves */
      try {
        var blob = new Blob([text], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
        resolve(true);
      } catch (e) { resolve(false); }
    });
  };

  /* Extra lines for the About panel. */
  P.aboutExtra = function () {
    var h = UI.h;
    var out = [];
    if (host.sync === 'on') out.push(h('p.muted', 'Progress is also saved to your Claude account, so it follows you between devices.'));
    if (host.desktop && host.installState === 'available') {
      out.push(h('div.row', UI.button('Install as a desktop app', { kind: 'secondary', icon: 'desktop' }, function () {
        host.desktop.install.request().then(function (state) {
          if (state === 'installed') { host.installState = 'installed'; LD.app.refresh(); }
        }, function () {});
      })));
    } else if (host.desktop && host.installState === 'installed' && host.desktop.install.open && !host.desktop.window) {
      out.push(h('div.row', UI.button('Open the desktop app', { kind: 'secondary', icon: 'desktop' }, function () {
        host.desktop.install.open().catch(function () {});
      })));
    }
    return out.length ? out : null;
  };

  P.installable = function () { return !!(host.desktop && host.installState === 'available'); };
  P.requestInstall = function () { if (P.installable()) host.desktop.install.request().then(function () {}, function () {}); };

  function drawIcon() {
    var c = document.createElement('canvas');
    c.width = c.height = 256;
    var g = c.getContext('2d');
    var r = 48;
    g.fillStyle = '#bf3a2b';
    g.beginPath();
    g.moveTo(r, 0); g.arcTo(256, 0, 256, 256, r); g.arcTo(256, 256, 0, 256, r); g.arcTo(0, 256, 0, 0, r); g.arcTo(0, 0, 256, 0, r);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.5)';
    g.lineWidth = 4;
    g.strokeRect(22, 22, 212, 212);
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '600 150px "Klee One", "YuKyokasho", "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif';
    g.fillText('道', 128, 134);
    return c.toDataURL('image/png');
  }

  /* ---- progress sync through the host's database ---- */
  function startSync(claude) {
    Promise.all([claude.use('db'), claude.use('user')]).then(function (r) {
      var db = r[0], user = r[1];
      if (!db || !user || !user.id) return;
      return Promise.resolve(user.id()).then(function (id) {
        if (!id) return;
        var doc = db.doc('data/users/' + id + '/progress');
        var timer = null;
        var lastPushed = 0;
        function push() {
          var s = LD.store.get();
          if (s.updatedAt <= lastPushed) return;
          var stamp = s.updatedAt;
          doc.set({ v: 1, updatedAt: stamp, json: JSON.stringify(s) }).then(function () { lastPushed = stamp; }, function () {});
        }
        return doc.get().then(function (snap) {
          /* a cached or failed read says nothing about what is stored: never overwrite on it */
          if (snap && snap.metadata && snap.metadata.fromCache) return;
          var local = LD.store.get();
          var remote = null;
          if (snap && snap.exists) {
            try { remote = JSON.parse(snap.data().json); } catch (e) { remote = null; }
          }
          var localCards = Object.keys((local.langs.ja || { cards: {} }).cards).length;
          if (remote && remote.updatedAt > local.updatedAt + 1000) {
            lastPushed = remote.updatedAt;
            LD.store.adopt(remote);
            LD.app.applySettings();
            LD.app.refresh();
            if (localCards === 0) UI.toast('Your progress has been restored');
          }
          host.sync = 'on';
          LD.store.setRemote({ push: function () { clearTimeout(timer); timer = setTimeout(push, 2500); } });
          if (!remote || local.updatedAt > remote.updatedAt) { if (localCards > 0 || local.updatedAt > 0) push(); }
          document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { clearTimeout(timer); push(); } });
        });
      });
    }).catch(function () { /* sync is a convenience */ });
  }

  P.start = function () {
    var claude = root.claude;
    if (!claude || typeof claude.use !== 'function') return;

    claude.use('downloads').then(function (d) { if (d && d.save) host.downloads = d; }, function () {});

    claude.use('desktop').then(function (d) {
      if (!d) return;
      host.desktop = d;
      if (d.app && d.app.dock) {
        /* running as the installed app: give it its icon and a comfortable window */
        var setIcon = function () { try { d.app.dock.setIcon(drawIcon()).catch(function () {}); } catch (e) { /* ignore */ } };
        if (document.fonts && document.fonts.load) document.fonts.load('600 150px "Klee One"', '道').then(setIcon, setIcon); else setIcon();
        if (d.window && d.window.setOptions) d.window.setOptions({ width: 1180, height: 820, minWidth: 400, minHeight: 560 }).catch(function () {});
      }
      if (d.install && d.install.state) {
        return Promise.resolve(d.install.state()).then(function (state) {
          host.installState = state;
          LD.app.refresh();
        });
      }
    }, function () {}).catch(function () {});

    /* a spoken voice from the host, used only when the computer has no Japanese voice */
    claude.use('tts').then(function (t) {
      if (!t || !t.speak) return;
      setTimeout(function () {
        if (LD.audio.available('ja-JP')) return;
        LD.audio.setExternal({
          speak: function (text, lang, rate) {
            return t.speak(text, { language: String(lang || 'ja').split('-')[0], rate: Math.max(0.7, Math.min(1.5, rate || 1)) });
          },
          stop: function () { try { t.stop(); } catch (e) { /* ignore */ } }
        });
      }, 1800);
    }, function () {});

    startSync(claude);
  };
})(typeof window !== 'undefined' ? window : globalThis);
