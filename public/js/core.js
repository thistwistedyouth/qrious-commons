/* The Qrious Commons core: the switches, the list of rooms, Less motion, small helpers. Used by every page.
 * Nothing here asks the server anything but for the site's own plain files (the list of rooms).
 * The only script that talks to the server's code is js/keeper.js. */
(function () {
  "use strict";
  var QC = window.QC = window.QC || {};

  // ---------- switches ----------
  // Every part of the site has a switch. Set one to false and that part goes away:
  // its links are hidden on every page and its own pages send the visitor to the front door.
  QC.SWITCHES = {
    charter: true,   // the charter page (8 Dec 2026)
    art: true,       // the Art room: its front, the studio and the replay (8 Dec 2026)
    words: true,     // the Words room: the page that opens Fly By Words and shows Clive's songs (8 Dec 2026)
    studio: true,    // Clive's studio and its timeline (8 Dec 2026)
    signin: true,    // the keeper's sign-in: signin.html, the keeper's key in the menu, Hide and Show on the timeline (8 Dec 2026)
    artzoom: true,   // the Art room: Zoom into, and the journey in a replay (8 Dec 2026)
    artblend: true   // the Art room: the Blender and Smudge (8 Dec 2026)
  };
  QC.isOn = function (name) { return QC.SWITCHES[name] !== false; };

  // ---------- where the site's top folder is, from this page ----------
  // Every page asks for this script as <script src="js/core.js"> or <script src="../../js/core.js">: the part
  // before "js/core.js" is the way back to the top, so the same links work on any page.
  var me = document.currentScript, src = me ? me.getAttribute("src") || "" : "";
  QC.root = src.replace(/js\/core\.js.*$/, "");
  var meta = document.querySelector('meta[name="build"]'), build = meta ? meta.getAttribute("content") || "" : "";
  QC.build = /^[0-9a-f]{7,}$/.test(build) ? build.slice(0, 8) : "";
  QC.url = function (p) { return QC.root + p; };
  QC.guard = function (name) {
    if (QC.isOn(name)) return true;
    location.replace(QC.root + "index.html");
    return false;
  };

  // ---------- helpers ----------
  QC.el = function (tag, attrs, kids) {
    var e = document.createElement(tag), k;
    if (attrs) for (k in attrs) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "class") e.className = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  };
  // One of the site's own plain files, read fresh.
  QC.getJSON = function (path) {
    return fetch(QC.root + path, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("none"); return r.json(); });
  };
  // "rooms/art/replay.html?art={id}" with {id: "a b"} becomes "rooms/art/replay.html?art=a%20b".
  QC.fill = function (template, values) {
    return String(template || "").replace(/\{([a-z]+)\}/g, function (m, k) { return values && values[k] != null ? encodeURIComponent(values[k]) : ""; });
  };
  // A link from a room's entry: one of the site's own pages, or (for a linked room) another of Clive's sites.
  QC.link = function (href) { return /^https:\/\//.test(href) ? href : QC.root + href; };
  QC.isDay = function (s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + "T12:00:00Z")); };
  var toastTimer = null;
  QC.toast = function (msg) {
    var t = document.getElementById("qa-toast");
    if (!t) { t = QC.el("div", { id: "qa-toast", role: "status" }); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  };

  // ---------- the rooms (rooms.json, the room contract: docs/ROOMS.md) ----------
  // The one list of rooms. The front door, the menu, a studio and its timeline all read it,
  // so a new room appears everywhere by adding one entry and one folder.
  var roomsP = null;
  QC.rooms = function () {
    if (!roomsP) {
      roomsP = QC.getJSON("rooms.json").then(function (j) {
        return (j && Array.isArray(j.rooms) ? j.rooms : []).filter(function (r) {
          return r && typeof r.id === "string" && /^[a-z][a-z0-9-]*$/.test(r.id) && QC.isOn(r.id);
        });
      }, function () { return []; });
    }
    return roomsP;
  };
  // The small pictures the rooms use for their icon, drawn here as lines.
  var ICONS = {
    pencil: "M4 20l1-4L16 5l3 3L8 19z M14 7l3 3",
    words: "M4 6h16 M4 11h11 M4 16h14 M17 14l3 3-3 3",
    door: "M6 21V4h12v17 M4 21h16 M14.500 12.500v.01"
  };
  QC.icon = function (name) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("fill", "none"); svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8"); svg.setAttribute("stroke-linecap", "round"); svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    path.setAttribute("d", ICONS[name] || ICONS.door);
    svg.appendChild(path);
    return svg;
  };

  // ---------- Less motion ----------
  function lessMotion() { try { return localStorage.getItem("qc-motion") === "less"; } catch (e) { return false; } }
  function applyMotion() { if (lessMotion()) document.documentElement.setAttribute("data-motion", "less"); else document.documentElement.removeAttribute("data-motion"); }
  applyMotion();

  document.addEventListener("DOMContentLoaded", function () {
    // A part that is switched off: its links go.
    Array.prototype.forEach.call(document.querySelectorAll("[data-switch]"), function (e) {
      if (!QC.isOn(e.getAttribute("data-switch"))) e.hidden = true;
    });
    // Things that only work with scripts are hidden in the page and shown here.
    Array.prototype.forEach.call(document.querySelectorAll("[data-script]"), function (e) { e.hidden = false; });
    var chk = document.getElementById("lessMotion");
    if (chk) {
      chk.checked = lessMotion();
      chk.addEventListener("change", function () {
        try { if (chk.checked) localStorage.setItem("qc-motion", "less"); else localStorage.removeItem("qc-motion"); } catch (e) {}
        applyMotion();
      });
    }
    // The rooms in the menu and on the front door: written into the page for a visitor with scripts off,
    // and made again here from the list, so a new room needs no page changed.
    var spots = document.querySelectorAll("[data-room-links]");
    if (spots.length) QC.rooms().then(function (rooms) {
      if (!rooms.length) return;
      Array.prototype.forEach.call(spots, function (spot) {
        var chips = spot.getAttribute("data-room-links") === "chips";
        spot.textContent = "";
        rooms.forEach(function (r) {
          var a = QC.el("a", { href: QC.link(r.page) });
          if (chips) { a.appendChild(QC.icon(r.icon)); a.appendChild(document.createTextNode(String(r.name).replace(/^The /, "").replace(/ room$/, ""))); }
          else a.textContent = r.name;
          spot.appendChild(a);
        });
      });
    });
    // Closing the menu: a tap anywhere else, or Escape.
    document.addEventListener("click", function (e) {
      Array.prototype.forEach.call(document.querySelectorAll("details.menu[open], details.settings[open]"), function (d) { if (!d.contains(e.target)) d.open = false; });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      Array.prototype.forEach.call(document.querySelectorAll("details.menu[open], details.settings[open]"), function (d) { d.open = false; var s = d.querySelector("summary"); if (s) s.focus(); });
    });
  });
})();
