/* The Art room's front page: the drawings kept on this device, and opening a drawing file.
 * Everything here stays on the device: a file that is opened is read by the browser and kept in it, never sent. */
(function () {
  "use strict";
  var QA = window.QA, QC = window.QC, el = QC.el;
  function $(id) { return document.getElementById(id); }

  // ---------- the drawings on this device ----------
  function list() {
    var box = $("mine");
    QA.store.list().then(function (metas) {
      if (!metas.length) return;
      box.textContent = "";
      metas.forEach(function (m) {
        var rm = el("button", { class: "btn small", type: "button", text: "Delete" }), armed = false;
        rm.addEventListener("click", function () {
          if (!armed) {
            armed = true; rm.textContent = "Really delete?"; rm.classList.add("danger");
            setTimeout(function () { armed = false; rm.textContent = "Delete"; rm.classList.remove("danger"); }, 4000);
            return;
          }
          QA.store.remove(m.id).then(function () { card.remove(); QA.toast("Deleted from this device."); if (!box.children.length) location.reload(); });
        });
        var save = el("button", { class: "btn small", type: "button", text: "Download file" });
        save.addEventListener("click", function () {
          QA.store.get(m.id).then(function (d) {
            if (d) QA.download(QA.slug(d.title) + ".qriousart.json", new Blob([JSON.stringify(d)], { type: "application/json" }));
          });
        });
        var card = el("div", { class: "piece" }, [
          el("a", { class: "thumb", href: "replay.html?local=" + encodeURIComponent(m.id), "aria-label": "Replay " + (m.title || "this drawing") },
            [m.thumb ? el("img", { src: m.thumb, alt: "" }) : null]),
          el("div", { class: "meta" }, [
            el("span", { class: "name", text: m.title || "Untitled" }),
            el("span", { class: "when", text: QA.fmtDate(m.updated || m.created) + (m.strokes ? ", " + m.strokes + " strokes" : "") }),
            el("div", { class: "acts" }, [
              el("a", { class: "btn small primary", href: "replay.html?local=" + encodeURIComponent(m.id), text: "Replay" }),
              el("a", { class: "btn small", href: "studio.html?id=" + encodeURIComponent(m.id), text: "Keep drawing" }),
              save, rm
            ])
          ])
        ]);
        box.appendChild(card);
      });
    }, function () {});
  }

  // ---------- opening a drawing file (one made here, or on qriousart.com) ----------
  // The small picture for the card is drawn from the strokes, as everywhere else.
  function thumbOf(doc) {
    try {
      var P = QA.renderFinal(doc), full = document.createElement("canvas"), c = document.createElement("canvas");
      full.width = doc.w; full.height = doc.h;
      P.render(full.getContext("2d")); P.free();
      c.width = 360; c.height = Math.round(360 * doc.h / doc.w);
      c.getContext("2d").drawImage(full, 0, 0, c.width, c.height);
      full.width = full.height = 0;
      return c.toDataURL("image/jpeg", 0.82);
    } catch (e) { return ""; }
  }
  function strokes(doc) {
    var n = 0;
    QA.allLevels(doc).forEach(function (d) { for (var i = 0; i < d.log.length; i++) if (d.log[i].k === "s") n++; });
    return n;
  }
  $("openBtn").addEventListener("click", function () { $("openFile").click(); });
  $("openFile").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) { QA.toast("That file is too big to be a drawing."); return; }
    var reader = new FileReader();
    reader.onerror = function () { QA.toast("That file couldn't be read."); };
    reader.onload = function () {
      var doc = null;
      try { doc = JSON.parse(String(reader.result)); } catch (err) { doc = null; }
      if (!QA.isDoc(doc) || typeof doc.id !== "string" || !doc.id) { QA.toast("That isn't a drawing file from the Art room or QriousArt."); return; }
      // It never silently replaces a drawing already on this device: a second copy gets an id of its own.
      QA.store.get(doc.id).then(function (old) {
        if (old && old.updated !== doc.updated) doc.id = "d" + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
        var deep = QA.levels(doc).length;
        var meta = { id: doc.id, title: doc.title || "", created: doc.created || Date.now(), updated: doc.updated || Date.now(),
          w: doc.w, h: doc.h, strokes: strokes(doc), thumb: thumbOf(doc), finished: false };
        if (deep > 1) meta.levels = deep;
        return QA.store.save(doc, meta);
      }).then(function () {
        location.href = "replay.html?local=" + encodeURIComponent(doc.id);
      }, function () { QA.toast("Couldn't keep it on this device."); });
    };
    reader.readAsText(file);
  });

  list();
})();
