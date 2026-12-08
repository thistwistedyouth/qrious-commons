/* A studio's timeline: what one person has made in every room, newest first, together.
 * It reads the list of rooms (rooms.json) and, for each room, that studio's own list (studios/NAME/ + the room's
 * piece.list). It knows nothing about any one room: where a piece plays and how its picture is made both come
 * from the room's entry, so a new room shows here by adding one entry and one folder (docs/ROOMS.md).
 * A piece the keeper has hidden is left out for everyone but the keeper, who sees it marked, with Show.
 * Nothing here asks the server's code anything: the keeper's questions go through js/keeper.js. */
(function () {
  "use strict";
  var QC = window.QC, el = QC.el, K = QC.keeper;
  if (!QC.guard("studio")) return;
  var STUDIO = document.body.getAttribute("data-studio") || "";
  if (!/^[a-z0-9-]+$/.test(STUDIO)) return;
  var box = document.getElementById("timeline");
  QC.pictures = QC.pictures || {};

  function text(v, max) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max); }
  function niceDay(day) {
    try { return new Date(day + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); } catch (e) { return day; }
  }
  function month(day) {
    try { return new Date(day + "T12:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }); } catch (e) { return ""; }
  }
  function hostOf(url) { var m = /^https:\/\/([^\/]+)/.exec(url || ""); return m ? m[1].replace(/^www\./, "") : ""; }

  // A room's picture script is one of the site's own files, named in the room's entry. Loaded once, in order.
  var loaded = {};
  function loadScript(path) {
    if (!/^[a-z0-9][a-z0-9._\/-]*\.js$/i.test(path) || path.indexOf("..") !== -1) return Promise.resolve();
    if (!loaded[path]) loaded[path] = new Promise(function (res) {
      var s = document.createElement("script");
      s.src = QC.root + path + (QC.build ? "?v=" + QC.build : "");
      s.onload = s.onerror = function () { res(); };
      document.head.appendChild(s);
    });
    return loaded[path];
  }
  function pictureScripts(room) {
    var list = room.picture && room.picture.by === "script" && Array.isArray(room.picture.scripts) ? room.picture.scripts : [];
    return list.reduce(function (p, path) { return p.then(function () { return loadScript(path); }); }, Promise.resolve());
  }

  // One room's pieces in this studio, as timeline items.
  function itemsOf(room, all) {
    var list = room.piece && typeof room.piece.list === "string" ? room.piece.list : "";
    if (!/^[a-z0-9][a-z0-9._\/-]*\.json$/i.test(list) || list.indexOf("..") !== -1) return Promise.resolve([]);
    return QC.getJSON("studios/" + STUDIO + "/" + list).then(function (j) { return j && Array.isArray(j.pieces) ? j.pieces : []; }, function () { return []; })
      .then(function (pieces) {
        pieces = pieces.filter(function (p) { return p && typeof p.id === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/.test(p.id); });
        // Until the first real piece is there, the room's example stands in, labelled as an example.
        if (!pieces.length && room.example && room.example.player) {
          return [{ room: room, example: true, id: "", title: text(room.example.title, 120) || "An example", day: "", href: QC.link(room.example.player) }];
        }
        return K.shown(room.id, pieces, all).then(function (shown) {
          return shown.map(function (p) {
            return { room: room, id: p.id, title: text(p.title, 120) || "Untitled", by: text(p.by, 60), day: QC.isDay(p.day) ? p.day : "",
              pic: typeof p.pic === "string" ? p.pic : "", hidden: !!p.hidden, href: QC.link(QC.fill(room.player, { id: p.id, studio: STUDIO })) };
          });
        });
      });
  }

  function thumb(it) {
    var room = it.room, a = el("a", { class: "thumb", href: it.href, "aria-label": it.title });
    if (room.picture && room.picture.by === "script") {
      pictureScripts(room).then(function () { if (QC.pictures[room.id]) QC.pictures[room.id](it, a, STUDIO); });
    } else if (/^[A-Za-z0-9][A-Za-z0-9._-]*\.(jpg|jpeg|png|webp)$/i.test(it.pic)) {
      a.appendChild(el("img", { src: QC.root + "studios/" + STUDIO + "/" + it.pic, alt: "" }));
    } else {
      a.className = "thumb face";
      a.appendChild(document.createTextNode(it.title));
      a.appendChild(el("small", { text: String(room.name).replace(/^The /, "") }));
    }
    return a;
  }

  function card(it, keeper) {
    var room = it.room, host = hostOf(it.href), linked = room.kind === "linked";
    var facts = it.example ? "Drawn by code, to show how a piece replays. It stands in until Clive's first one is here."
      : linked ? (it.by ? "by " + it.by + ", " : "") + "kept on " + (host || "its own site") : "Every step was kept, so it can be watched being made.";
    var acts = el("div", { class: "tl-acts" }, [
      el("a", { class: "btn small primary", href: it.href, text: linked ? "Open on " + (host || "its own site") : "Watch it being made" })
    ]);
    var item = el("article", { class: "tl-item" + (it.hidden ? " is-hidden" : "") }, [
      thumb(it),
      el("div", { class: "tl-body" }, [
        el("div", { class: "tl-top" }, [
          el("span", { class: "tag", text: String(room.name).replace(/^The /, "") }),
          it.example ? el("span", { class: "tag eg", text: "Example" }) : null,
          it.hidden ? el("span", { class: "tag hid", text: "Hidden" }) : null,
          it.day ? el("span", { text: niceDay(it.day) }) : null
        ]),
        el("h3", null, [el("a", { href: it.href, text: it.title })]),
        el("p", { class: "soft", text: facts }),
        acts
      ])
    ]);
    if (keeper && !it.example) {
      var b = el("button", { class: "btn small", type: "button", text: it.hidden ? "Show" : "Hide" });
      b.addEventListener("click", function () {
        b.disabled = true;
        (it.hidden ? K.show(room.id, it.id) : K.hide(room.id, it.id)).then(function (r) {
          if (r.ok) { QC.toast(it.hidden ? "It is back on show." : "Hidden. It is kept safe and can come back any time."); draw(); return; }
          b.disabled = false;
          QC.toast(r.status === 401 ? "You've been signed out. Sign in again from the menu." : r.status === 0 ? "The site can't be reached. Check the internet and try again." : "That didn't work. Try again in a moment.");
        });
      });
      acts.appendChild(b);
    }
    return item;
  }

  function draw() {
    Promise.all([QC.rooms(), K.signedIn()]).then(function (r) {
      var rooms = r[0], keeper = r[1];
      var note = document.getElementById("keeperNote");
      if (note) note.hidden = !keeper;
      return Promise.all(rooms.map(function (room) { return itemsOf(room, keeper); })).then(function (lists) {
        var items = [].concat.apply([], lists), examples = items.filter(function (it) { return it.example; });
        items = items.filter(function (it) { return !it.example; });
        // Newest first. Pieces of the same day keep the order of the rooms, and of their own lists.
        items = items.map(function (it, n) { return { it: it, n: n }; }).sort(function (a, b) {
          return a.it.day === b.it.day ? a.n - b.n : (a.it.day < b.it.day ? 1 : -1);
        }).map(function (x) { return x.it; });
        box.textContent = "";
        if (!items.length && !examples.length) { box.appendChild(el("p", { class: "empty", text: "Nothing here yet." })); return; }
        var last = null;
        items.forEach(function (it) {
          var m = it.day ? month(it.day) : "Undated";
          if (m !== last) { box.appendChild(el("h3", { class: "tl-month", text: m })); last = m; }
          box.appendChild(card(it, keeper));
        });
        if (examples.length) {
          box.appendChild(el("h3", { class: "tl-month", text: "Until the first one is made" }));
          examples.forEach(function (it) { box.appendChild(card(it, keeper)); });
        }
      });
    }).catch(function () {
      box.textContent = "";
      box.appendChild(el("p", { class: "empty", text: "The timeline couldn't be fetched. Try again in a moment." }));
    });
  }
  draw();
})();
