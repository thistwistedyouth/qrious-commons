// The quick round's look at the rooms and the pieces (tools/check.sh runs it).
//   node tools/check-pieces.js rooms     every room in public/rooms.json keeps every part of the room contract
//   node tools/check-pieces.js pieces    every published piece carries its version number and is in its list
// It prints one line and ends with 0 if all is well, 1 if not.
'use strict';
const fs = require('fs');
const path = require('path');
const pub = path.join(__dirname, '..', 'public');
const what = process.argv[2];
const bad = [];
function read(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
function str(v) { return typeof v === 'string' && v.trim() !== ''; }
function own(p) { return str(p) && !/^[a-z]+:|^\/\//i.test(p) && p.indexOf('..') === -1; }   // one of the site's own files
function there(p) { return fs.existsSync(path.join(pub, p.split('?')[0])); }

let rooms = [];
try {
  const j = read(path.join(pub, 'rooms.json'));
  if (typeof j.v !== 'number') bad.push('rooms.json has no version number (v)');
  rooms = Array.isArray(j.rooms) ? j.rooms : [];
  if (!rooms.length) bad.push('rooms.json lists no rooms');
} catch (e) { bad.push('public/rooms.json cannot be read'); }

if (what === 'rooms') {
  const seen = new Set();
  for (const r of rooms) {
    const id = r && r.id, at = 'room "' + id + '"';
    // 1. its id, name, one-line purpose and icon
    if (!str(id) || !/^[a-z][a-z0-9-]*$/.test(id)) { bad.push('a room has no id (small letters, numbers and dashes)'); continue; }
    if (seen.has(id)) bad.push(at + ' is listed twice'); seen.add(id);
    for (const k of ['name', 'purpose', 'icon']) if (!str(r[k])) bad.push(at + ' has no ' + k);
    // 2. its kind
    if (r.kind !== 'built' && r.kind !== 'linked') bad.push(at + ' must say its kind: built or linked');
    // its own folder, and its front page
    if (!fs.existsSync(path.join(pub, 'rooms', id, 'index.html'))) bad.push(at + ' has no folder with a front page (public/rooms/' + id + '/index.html)');
    if (!own(r.page) || !there(r.page)) bad.push(at + ' has no page on this site');
    // 3. its making page
    if (r.kind === 'built' && !(own(r.make) && there(r.make))) bad.push(at + ' is built, so its making page must be a page on this site');
    if (r.kind === 'linked' && !/^https:\/\/[a-z0-9.-]+\//.test(r.make || '')) bad.push(at + ' is linked, so its making page must be an https address');
    // 4. what a piece is, with a version number
    const p = r.piece || {};
    for (const k of ['what', 'file', 'versionAt', 'madeBy', 'list']) if (!str(p[k])) bad.push(at + ': piece has no ' + k);
    if (typeof p.version !== 'number' || p.version < 1) bad.push(at + ': piece has no version number');
    if (str(p.list) && !/^[a-z0-9][a-z0-9._\/-]*\.json$/i.test(p.list)) bad.push(at + ': piece.list must be a .json file inside a studio');
    // 5. a player that replays a piece, and a picture of it for the timeline
    if (!str(r.player) || r.player.indexOf('{id}') === -1) bad.push(at + ' has no player that takes a piece ({id})');
    else if (r.kind === 'built' && !(own(r.player) && there(r.player))) bad.push(at + ' is built, so its player must be a page on this site');
    else if (r.kind === 'linked' && !/^https:\/\//.test(r.player)) bad.push(at + ' is linked, so its player must be an https address');
    const pic = r.picture || {};
    if (pic.by === 'script') {
      if (!Array.isArray(pic.scripts) || !pic.scripts.length) bad.push(at + ': picture by script names no scripts');
      else for (const s of pic.scripts) if (!own(s) || !/\.js$/.test(s) || !there(s)) bad.push(at + ': picture script ' + s + ' is not a script on this site');
    } else if (pic.by !== 'file') bad.push(at + ' must say how a piece\'s picture is made (picture.by: script or file)');
    if (r.example && !(own(r.example.player) && there(r.example.player) && str(r.example.title))) bad.push(at + ': its example needs a title and a player on this site');
    // 6. which words in a piece another person will read
    if (!Array.isArray(r.words) || !r.words.every(str)) bad.push(at + ' must list the words in a piece that another person will read (words: [...], empty if none)');
  }
  // A room's folder with no entry is a room nobody can find, or half of a room.
  const dir = path.join(pub, 'rooms');
  if (fs.existsSync(dir)) for (const n of fs.readdirSync(dir)) if (fs.statSync(path.join(dir, n)).isDirectory() && !seen.has(n)) bad.push('public/rooms/' + n + '/ has no entry in rooms.json');
  if (bad.length) { console.log('The room contract is broken: ' + bad.join('; ') + '.'); process.exit(1); }
  console.log('Every room keeps every part of the room contract (' + rooms.map(r => r.id).join(', ') + ').');
  process.exit(0);
}

if (what === 'pieces') {
  let count = 0;
  const studiosDir = path.join(pub, 'studios');
  const studios = fs.existsSync(studiosDir) ? fs.readdirSync(studiosDir).filter(n => fs.statSync(path.join(studiosDir, n)).isDirectory()) : [];
  for (const studio of studios) {
    if (!/^[a-z0-9-]+$/.test(studio)) { bad.push('studios/' + studio + ': a studio\'s folder may use small letters, numbers and dashes only'); continue; }
    for (const r of rooms) {
      const p = r && r.piece;
      if (!p || !str(p.list)) continue;
      const listFile = path.join(studiosDir, studio, p.list), at = 'studios/' + studio + '/' + p.list;
      if (!fs.existsSync(listFile)) continue;
      let list;
      try { list = read(listFile); } catch (e) { bad.push(at + ' cannot be read'); continue; }
      if (typeof list.v !== 'number') bad.push(at + ' has no version number (v)');
      if (!Array.isArray(list.pieces)) { bad.push(at + ' has no pieces list'); continue; }
      const ids = new Set();
      for (const line of list.pieces) {
        if (!line || !str(line.id) || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/.test(line.id)) { bad.push(at + ' has a line with no id, or an id with odd letters in it'); continue; }
        if (ids.has(line.id)) bad.push(at + ' lists ' + line.id + ' twice'); ids.add(line.id);
        if (!str(line.title)) bad.push(at + ': ' + line.id + ' has no title');
        if (line.pic != null && !(str(line.pic) && /^[A-Za-z0-9][A-Za-z0-9._-]*\.(jpg|jpeg|png|webp)$/i.test(line.pic) && fs.existsSync(path.join(studiosDir, studio, line.pic)))) bad.push(at + ': the picture of ' + line.id + ' must be a copy in the studio\'s folder');
        count++;
      }
      // A built room's pieces are files beside their list, each carrying its version number.
      if (r.kind !== 'built') continue;
      const dir = path.dirname(listFile);
      for (const id of ids) if (!fs.existsSync(path.join(dir, id))) bad.push(at + ' lists ' + id + ', which is not in the folder');
      for (const name of fs.readdirSync(dir)) {
        if (name === path.basename(listFile) || !name.endsWith('.json')) continue;
        let doc;
        try { doc = read(path.join(dir, name)); } catch (e) { bad.push('studios/' + studio + '/' + path.dirname(p.list) + '/' + name + ' cannot be read'); continue; }
        if (!doc || doc.app !== p.madeBy) bad.push(name + ' is not a piece from ' + r.name);
        else if (typeof doc[p.versionAt] !== 'number') bad.push(name + ' has lost its version number (' + p.versionAt + ')');
        else if (doc[p.versionAt] > p.version) bad.push(name + ' is version ' + doc[p.versionAt] + ', newer than this site knows (' + p.version + ')');
        if (JSON.stringify(doc).length > 12 * 1024 * 1024) bad.push(name + ' is over 12 MB');
      }
    }
  }
  if (bad.length) { console.log('A published piece is not right: ' + bad.join('; ') + '.'); process.exit(1); }
  console.log('Every published piece carries its version number (' + count + ' in ' + studios.length + ' studio' + (studios.length === 1 ? '' : 's') + ').');
  process.exit(0);
}
console.log('Say what to check: rooms or pieces.');
process.exit(1);
