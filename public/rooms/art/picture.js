/* The Art room's picture for a timeline (the room contract, part 5: docs/ROOMS.md).
 * A drawing is never kept as a picture: its small picture is drawn here, from its strokes, when a card is shown.
 * A studio's timeline loads this file because rooms.json names it, and calls QC.pictures.art(piece, holder). */
(function () {
  "use strict";
  var QA = window.QA, QC = window.QC = window.QC || {};
  QC.pictures = QC.pictures || {};

  function paint(doc, holder) {
    if (!QA.isDoc(doc)) throw new Error("not a drawing");
    var P = QA.renderFinal(doc), full = document.createElement("canvas");
    full.width = doc.w; full.height = doc.h;
    P.render(full.getContext("2d"));
    P.free();
    var w = 480, small = document.createElement("canvas");
    small.width = w; small.height = Math.round(w * doc.h / doc.w);
    small.getContext("2d").drawImage(full, 0, 0, small.width, small.height);
    full.width = full.height = 0;
    small.setAttribute("role", "img");
    small.setAttribute("aria-label", "The finished drawing: " + (doc.title || "untitled"));
    holder.textContent = "";
    holder.appendChild(small);
  }

  // piece: a line of a studio's art list ({id: file name, ...}), or {example: true}. studio: the studio's folder name.
  QC.pictures.art = function (piece, holder, studio) {
    if (piece.example) { try { paint(QA.exampleDoc(), holder); } catch (e) {} return; }
    fetch(QC.root + "studios/" + studio + "/art/" + piece.id)
      .then(function (r) { if (!r.ok) throw new Error("missing"); return r.json(); })
      .then(function (doc) { paint(doc, holder); })
      .catch(function () {});
  };
})();
