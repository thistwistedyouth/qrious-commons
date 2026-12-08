/* Copied on 8 Dec 2026 from qrious-art, QriousArt by AJ, with thanks (public/js/replay.js).
 * The Art room's replay page: plays a drawing back, stroke by stroke. It is the room's player (docs/ROOMS.md).
 *   replay.html?local=ID                  a drawing kept on this device
 *   replay.html?studio=clive&art=FILE     a published drawing in a studio's folder (studios/clive/art/FILE)
 *   replay.html?example=1                 the example drawn by code
 * Changed from the original: where a published drawing is read from, the words, and the step cards left behind. */
(function () {
  "use strict";
  var QA = window.QA;
  function $(id) { return document.getElementById(id); }

  var q = new URLSearchParams(location.search);
  var localId = q.get("local"), art = q.get("art"), studio = q.get("studio") || "", justDone = q.get("done") === "1";
  var player = null, doc = null, scrubbing = false;

  QA.mountSettings($("settingsBox"));
  if (art && /^[a-z0-9-]+$/.test(studio)) {
    $("backBtn").href = "../../studios/" + studio + "/";
    $("backBtn").textContent = "Back to the studio";
  }

  function clockFmt(ms) {
    var s = Math.floor(ms / 1000), m = Math.floor(s / 60);
    s = s % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function fail(msg) {
    $("canvas").hidden = true;
    $("rMsg").hidden = false; $("rMsg").textContent = msg;
  }

  function fitCanvas() {
    var st = $("rstage"), c = $("canvas");
    var s = Math.min((st.clientWidth - 28) / c.width, (st.clientHeight - 28) / c.height);
    if (!(s > 0)) return;
    c.style.width = Math.floor(c.width * s) + "px"; c.style.height = Math.floor(c.height * s) + "px";
  }
  window.addEventListener("resize", fitCanvas);

  function load() {
    if (localId) return QA.store.get(localId);
    if (art && /^[a-z0-9][a-z0-9._-]*\.json$/i.test(art) && /^[a-z0-9-]+$/.test(studio)) {
      return fetch("../../studios/" + studio + "/art/" + art).then(function (r) { if (!r.ok) throw new Error("missing"); return r.json(); });
    }
    return Promise.resolve(QA.exampleDoc());
  }

  function start(d) {
    if (!QA.isDoc(d)) { fail(localId ? "That drawing can't be found on this device." : "That drawing can't be found."); return; }
    doc = d;
    $("rTitle").textContent = d.title || "Untitled drawing";
    $("rBy").textContent = art ? "from " + studio.charAt(0).toUpperCase() + studio.slice(1) + "'s studio" : (d.example ? "an example drawn by code" : "");
    document.title = (d.title || "Replay") + " · The Art room · The Qrious Commons";

    // A drawing with levels to zoom into plays its whole journey. Any other drawing plays as it always has.
    var back = true;
    try { back = localStorage.getItem("qa-zoomback") !== "off"; } catch (e) {}
    $("zback").checked = back;
    player = QA.replayer(d, $("canvas"), {
      speed: 1, skip: false, sound: true, back: back,
      onframe: function (p) {
        if (!scrubbing) $("scrub").value = String(Math.round(1000 * p.clock / Math.max(1, p.duration())));
        $("clock").textContent = clockFmt(p.clock) + " / " + clockFmt(p.duration());
      },
      onend: function () { showEnd(); $("playBtn").textContent = "Play"; }
    });
    $("clock").textContent = "0:00 / " + clockFmt(player.duration());
    $("zbackLab").hidden = !player.setBack;
    fitCanvas();
    player.play();
  }

  function showEnd() {
    var tl = player.tl;
    $("endHead").textContent = justDone ? "Finished" : "The end";
    $("endTime").textContent = "Drawn in " + QA.fmtTime(tl.totalKeep);
    $("endStrokes").textContent = tl.strokes + (tl.strokes === 1 ? " stroke" : " strokes") + (tl.levels > 1 ? ", " + tl.levels + " levels deep" : "");
    if (justDone) {
      $("endNote").hidden = false;
      $("endNote").textContent = "It is kept on this device. To keep it for good, or to put it somewhere else, download the drawing file.";
    }
    if (localId) {
      $("keepBtn").hidden = false; $("keepBtn").href = "studio.html?id=" + encodeURIComponent(localId);
      $("fileBtn").hidden = false;
      $("newBtn").textContent = "Draw another";
    }
    $("endcard").hidden = false;
  }

  $("playBtn").addEventListener("click", function () {
    if (!player) return;
    if (player.playing) { player.pause(); $("playBtn").textContent = "Play"; }
    else { $("endcard").hidden = true; player.play(); $("playBtn").textContent = "Pause"; }
  });
  $("againBtn").addEventListener("click", function () {
    $("endcard").hidden = true; player.seek(0); player.play(); $("playBtn").textContent = "Pause";
  });
  $("scrub").addEventListener("input", function (e) {
    if (!player) return;
    scrubbing = true; $("endcard").hidden = true;
    player.seek(player.duration() * Number(e.target.value) / 1000);
  });
  $("scrub").addEventListener("change", function () { scrubbing = false; });
  $("speed").addEventListener("input", function (e) {
    var sp = Math.pow(2, Number(e.target.value));
    $("speedOut").textContent = sp === 1 ? "Real speed" : sp + " times faster";
    if (player) player.setSpeed(sp);
  });
  $("skip").addEventListener("change", function (e) {
    if (!player) return;
    player.setSkip(e.target.checked);
    $("clock").textContent = clockFmt(player.clock) + " / " + clockFmt(player.duration());
  });
  $("zback").addEventListener("change", function (e) {
    try { localStorage.setItem("qa-zoomback", e.target.checked ? "on" : "off"); } catch (err) {}
    if (!player || !player.setBack) return;
    player.setBack(e.target.checked);
    $("clock").textContent = clockFmt(player.clock) + " / " + clockFmt(player.duration());
    if (!player.playing) player.seek(player.clock);
  });
  $("pngBtn").addEventListener("click", function () {
    if (!doc) return;
    $("canvas").toBlob(function (b) { if (b) QA.download(QA.slug(doc.title) + ".png", b); }, "image/png");
  });
  $("fileBtn").addEventListener("click", function () {
    if (!doc) return;
    QA.download(QA.slug(doc.title) + ".qriousart.json", new Blob([JSON.stringify(doc)], { type: "application/json" }));
  });

  load().then(start, function () { fail("That drawing couldn't be loaded."); });
})();
