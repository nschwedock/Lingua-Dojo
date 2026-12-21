/* Lingua Dojo — host integration.
   The app runs anywhere a browser does. This file holds the few things that
   depend on where it is running: saving a file, and optional extras offered by
   a host. Every extra is optional; if it is missing the app carries on. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var P = (LD.platform = {});
  var UI = LD.ui;

  var host = { downloads: null, desktop: null };

  /* Offer a text file to save. Resolves true if a download was started. */
  P.saveFile = function (filename, text) {
    if (host.downloads) {
      return host.downloads.save({ filename: filename, data: text }).then(function () { return true; }, function () { return false; });
    }
    return new Promise(function (resolve) {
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
        resolve(!root.claude);
      } catch (e) { resolve(false); }
    });
  };

  /* Extra controls for the About panel (an install button when a host offers one). */
  P.aboutExtra = function () {
    if (!host.desktop || !host.installState) return null;
    var h = UI.h;
    if (host.installState === 'available') {
      return h('div.row', UI.button('Install as a desktop app', { kind: 'secondary', icon: 'desktop' }, function () {
        try { host.desktop.install.request(); } catch (e) { /* ignore */ }
      }));
    }
    return null;
  };

  P.start = function () {
    var claude = root.claude;
    if (!claude || typeof claude.use !== 'function') return;

    claude.use('downloads').then(function (d) { if (d && d.save) host.downloads = d; }, function () {});

    claude.use('desktop').then(function (d) {
      if (!d || !d.install || !d.install.state) return;
      host.desktop = d;
      return Promise.resolve(d.install.state()).then(function (state) {
        host.installState = state;
        LD.app.refresh();
      });
    }, function () {}).catch(function () {});
  };
})(typeof window !== 'undefined' ? window : globalThis);
