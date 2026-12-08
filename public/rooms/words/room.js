/* The Words room's front page: cards for Clive's own songs and flybys, read from his studio's list
 * (studios/clive/words.json). A card opens the song on flybywords.com by its share address.
 * Nothing from flybywords.com is loaded into the page: a card's picture, if it has one, is a copy in this project.
 * With scripts off, the page shows one card, the Fly By Words front page. */
(function () {
  "use strict";
  var QC = window.QC, el = QC.el;
  if (!QC.guard("words")) return;
  var STUDIO = "clive";

  QC.rooms().then(function (rooms) {
    var room = rooms.filter(function (r) { return r.id === "words"; })[0];
    if (!room) return;
    return QC.getJSON("studios/" + STUDIO + "/" + room.piece.list).then(function (j) {
      var pieces = (j && Array.isArray(j.pieces) ? j.pieces : []).filter(function (p) {
        return p && typeof p.id === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/.test(p.id);
      });
      return QC.keeper.shown("words", pieces, false).then(function (list) {
        if (!list.length) return;
        var box = document.getElementById("cards");
        box.textContent = "";
        list.forEach(function (p) {
          var href = QC.fill(room.player, { id: p.id, studio: STUDIO }), title = String(p.title || "A song").slice(0, 120);
          var pic = typeof p.pic === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]*\.(jpg|jpeg|png|webp)$/i.test(p.pic)
            ? el("a", { class: "thumb", href: href }, [el("img", { src: QC.root + "studios/" + STUDIO + "/" + p.pic, alt: "" })])
            : el("a", { class: "thumb face", href: href }, [title, el("small", { text: p.by ? "by " + String(p.by).slice(0, 60) : "A flyby" })]);
          box.appendChild(el("div", { class: "piece" }, [
            pic,
            el("div", { class: "meta" }, [
              el("span", { class: "name", text: title }),
              el("span", { class: "when", text: p.by ? "by " + String(p.by).slice(0, 60) + ", on Fly By Words" : "On Fly By Words" }),
              el("div", { class: "acts" }, [el("a", { class: "btn small primary", href: href, text: "Open on Fly By Words" })])
            ])
          ]));
        });
      });
    });
  }).catch(function () {});
})();
