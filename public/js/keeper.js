/* Copied on 8 Dec 2026 from qrious-art, QriousArt by AJ, with thanks (public/js/aj.js: AJ's sign-in, the page's side),
 * and made the keeper's. The sketchbook login, the locker and the shelf were left behind.
 *
 * The Qrious Commons: the keeper's sign-in, on the page's side. A SAFE part.
 * THIS IS THE ONLY SCRIPT ON THE SITE THAT ASKS THE SERVER'S CODE ANYTHING (api/keeper.php). tools/check.sh fails on any other.
 *
 * For every visitor: the list of pieces the keeper has hidden (api/hidden.json, a plain file the server writes),
 * so a hidden piece is left out of a studio's timeline and a room's cards. Nothing is sent, nothing is kept.
 *
 * For the keeper (Clive): the questions that sign him in and out and hide or show one of his own pieces.
 * What it sends: his password when he signs in, and the room and id of a piece to hide or show. Nothing else,
 * and never anything a visitor makes or types.
 *
 * The keeper's link in the menu only shows on a device that has opened the sign-in page (signin.html) once.
 * That is not the lock, only tidiness, so visitors are not offered a sign-in that is not for them.
 * The lock is his password, checked on the server.
 */
(function () {
  "use strict";
  var QC = window.QC = window.QC || {};
  var API = QC.root + "api/keeper.php", KEY = "qc-keeper-key";

  function remembered() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function remember() { try { localStorage.setItem(KEY, "1"); } catch (e) {} }

  // {art: [ids], words: [ids]}: only lists of plain names are kept.
  function norm(j) {
    var o = {}, k;
    if (j && typeof j === "object") for (k in j) {
      if (Object.prototype.hasOwnProperty.call(j, k) && /^[a-z][a-z0-9-]{0,30}$/.test(k) && Array.isArray(j[k])) {
        o[k] = j[k].filter(function (f) { return typeof f === "string"; });
      }
    }
    return o;
  }

  // ---------- what is hidden (every visitor) ----------
  var hiddenP = null;
  function hidden() {
    if (!QC.isOn("signin")) return Promise.resolve({});
    if (!hiddenP) {
      hiddenP = fetch(QC.root + "api/hidden.json", { cache: "no-cache" })
        .then(function (r) { if (!r.ok) throw new Error("none"); return r.json(); })
        .then(norm, function () { return norm(null); });
    }
    return hiddenP;
  }
  // The pieces of one room, with the hidden ones left out. With all = true (the keeper signed in) they stay
  // in, each marked hidden: true. Each piece is {id, ...}.
  function shown(kind, pieces, all) {
    return hidden().then(function (h) {
      var gone = h[kind] || [];
      return pieces.filter(function (p) { p.hidden = gone.indexOf(p.id) >= 0; return all || !p.hidden; });
    });
  }

  // ---------- the keeper's questions to the server ----------
  var stateP = null;
  function state(fresh) {
    if (!stateP || fresh) {
      stateP = fetch(API + "?a=state", { credentials: "same-origin", cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || j.ok !== true) throw new Error("no answer");
          if (j.hidden) hiddenP = Promise.resolve(norm(j.hidden));
          return { ok: true, ready: !!j.ready, signedIn: !!j.signedIn };
        })
        .catch(function () { return { ok: false, ready: false, signedIn: false }; });
    }
    return stateP;
  }
  // Is the keeper signed in on this device? A device that never opened the sign-in page is not asked about.
  function signedIn() {
    if (!QC.isOn("signin") || !remembered()) return Promise.resolve(false);
    return state().then(function (s) { return s.ok && s.signedIn; });
  }

  function ask(action, body) {
    return fetch(API + "?a=" + action, {
      method: "POST", credentials: "same-origin", cache: "no-store",
      headers: { "Content-Type": "application/json", "X-QriousCommons": "1" },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.status = r.status; return j; });
    }, function () { return { status: 0, error: "offline" }; }).then(function (j) {
      if (j.hidden) hiddenP = Promise.resolve(norm(j.hidden));
      if (typeof j.signedIn === "boolean") stateP = Promise.resolve({ ok: true, ready: true, signedIn: j.signedIn });
      if (j.signedIn) { remember(); showLink(); }
      return j;
    });
  }

  // ---------- the keeper's link in the menu ----------
  function showLink() {
    if (!QC.isOn("signin") || !remembered()) return;
    Array.prototype.forEach.call(document.querySelectorAll(".keeper-link"), function (a) {
      a.hidden = false;
      signedIn().then(function (on) { a.textContent = on ? "Keeper: signed in" : "Keeper's sign-in"; });
    });
  }
  document.addEventListener("DOMContentLoaded", showLink);

  QC.keeper = {
    hidden: hidden,
    shown: shown,
    state: state,
    signedIn: signedIn,
    remembered: remembered,
    remember: remember,
    setup: function (pw) { return ask("setup", { password: pw }); },
    signIn: function (pw) { return ask("signin", { password: pw }); },
    signOut: function () { return ask("signout"); },
    hide: function (kind, id) { return ask("hide", { kind: kind, id: id }); },
    show: function (kind, id) { return ask("show", { kind: kind, id: id }); }
  };
})();
