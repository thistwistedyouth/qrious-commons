/* Copied on 8 Dec 2026 from qrious-art, QriousArt by AJ, with thanks (public/js/signin.js), and made the keeper's.
 * The keeper's sign-in page. The first time, it asks for his password to be chosen. After that it signs him in,
 * shows what he has hidden, and signs him out. The talking to the server is in js/keeper.js, and only there. */
(function () {
  "use strict";
  var QC = window.QC, K = QC.keeper;
  function $(id) { return document.getElementById(id); }
  if (!QC.guard("signin")) return;

  var PANES = ["paneWait", "paneFirst", "paneIn", "paneDone", "paneOff"];
  function show(name) {
    PANES.forEach(function (p) { $(p).hidden = p !== name; });
    var first = $(name).querySelector("input:not([hidden])");
    if (first) setTimeout(function () { first.focus(); }, 50);
  }
  function say(id, text) { $(id).textContent = text || ""; }
  function busy(form, on) {
    Array.prototype.forEach.call(form.querySelectorAll("button, input"), function (e) { e.disabled = on; });
  }
  function minutes(s) { var m = Math.ceil(s / 60); return m + " minute" + (m === 1 ? "" : "s"); }
  var OFFLINE = "The site can't be reached. Check the internet and try again.", ODD = "Something went wrong. Try again in a moment.";

  // The "Show" keys beside each password.
  Array.prototype.forEach.call(document.querySelectorAll(".k-show"), function (b) {
    b.addEventListener("click", function () {
      var input = $(b.getAttribute("data-for")), on = input.type === "password";
      input.type = on ? "text" : "password";
      b.textContent = on ? "Hide" : "Show";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      input.focus();
    });
  });

  // ---------- the first time: choose the password ----------
  $("paneFirst").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var a = $("newPw").value, b = $("newPw2").value, form = this;
    if (a.length < 8) { say("firstMsg", "It needs at least 8 letters, numbers or spaces."); $("newPw").focus(); return; }
    if (a !== b) { say("firstMsg", "The two don't match. Try typing them again."); $("newPw2").value = ""; $("newPw2").focus(); return; }
    say("firstMsg", ""); busy(form, true);
    K.setup(a).then(function (r) {
      busy(form, false);
      if (r.ok) { $("newPw").value = $("newPw2").value = ""; done(); return; }
      if (r.error === "ready") { show("paneIn"); say("inMsg", "A password has already been chosen. Sign in with it."); return; }
      if (r.error === "length") { say("firstMsg", "It needs at least 8 letters, numbers or spaces."); return; }
      say("firstMsg", r.status === 0 ? OFFLINE : ODD);
    });
  });

  // ---------- signing in ----------
  $("paneIn").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var pw = $("pw").value, form = this;
    if (!pw) { say("inMsg", "Type your password first."); $("pw").focus(); return; }
    say("inMsg", "Checking."); busy(form, true);
    K.signIn(pw).then(function (r) {
      busy(form, false);
      if (r.ok) { $("pw").value = ""; say("inMsg", ""); done(); return; }
      $("pw").select();
      if (r.error === "wrong") say("inMsg", "That's not it. " + (r.left > 1 ? r.left + " more tries" : "One more try") + " before a short pause.");
      else if (r.error === "paused") say("inMsg", "Lots of tries, so the sign-in is having a rest. Try again in " + minutes(r.wait || 900) + ".");
      else if (r.error === "not-ready") show("paneFirst");
      else say("inMsg", r.status === 0 ? OFFLINE : ODD);
    });
  });

  // ---------- signed in ----------
  function done() { show("paneDone"); listHidden(); }

  // What is hidden, by room, each with Show.
  function listHidden() {
    var box = $("hiddenList");
    Promise.all([K.hidden(), QC.rooms()]).then(function (r) {
      var h = r[0], names = {}, rows = [];
      r[1].forEach(function (room) { names[room.id] = room.name; });
      Object.keys(h).forEach(function (kind) { h[kind].forEach(function (id) { rows.push({ kind: kind, id: id }); }); });
      box.textContent = "";
      if (!rows.length) { box.appendChild(QC.el("p", { class: "soft", text: "Nothing is hidden. Every piece in your studio is on show." })); return; }
      var ul = QC.el("ul", { class: "k-list" });
      rows.forEach(function (row) {
        var back = QC.el("button", { class: "btn small", type: "button", text: "Show" });
        back.addEventListener("click", function () {
          back.disabled = true;
          K.show(row.kind, row.id).then(function (res) {
            if (res.ok) { QC.toast("It is back on show."); listHidden(); return; }
            back.disabled = false;
            if (res.status === 401) { QC.toast("You've been signed out. Sign in again."); show("paneIn"); return; }
            QC.toast(res.status === 0 ? OFFLINE : "That didn't work. Try again in a moment.");
          });
        });
        ul.appendChild(QC.el("li", null, [QC.el("span", { class: "k-name", text: (names[row.kind] || row.kind) + ": " + row.id }), back]));
      });
      box.appendChild(ul);
    });
  }

  $("outBtn").addEventListener("click", function () {
    var b = this;
    b.disabled = true;
    K.signOut().then(function () { b.disabled = false; show("paneIn"); say("inMsg", "You're signed out on this device."); });
  });
  $("againBtn").addEventListener("click", begin);

  function begin() {
    show("paneWait");
    K.state(true).then(function (s) {
      if (!s.ok) { show("paneOff"); return; }
      K.remember();   // this device has opened the keeper's page, so its menu shows the keeper's link from now on
      if (!s.ready) show("paneFirst");
      else if (s.signedIn) done();
      else show("paneIn");
    });
  }
  begin();
})();
