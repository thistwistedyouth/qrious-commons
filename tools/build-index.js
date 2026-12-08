// Copied on 8 Dec 2026 from qrious-art, QriousArt by AJ, with thanks (tools/build-index.js), and cut down to drawings.
// Makes the list of published drawings in each studio, so nobody has to edit a list by hand.
//   node tools/build-index.js
// GitHub runs it before every upload (.github/workflows/publish.yml). Run it here too after adding a drawing.
//
// public/studios/NAME/art/   Any *.qriousart.json that has no line in index.json gets one, at the front (newest first).
//                            Lines already there keep their place, title and date. A line whose file has gone is dropped.
//                            Each line: id (the file's name), title, date ("December 2026"), day ("2026-12-08").
// The Words room's list (studios/NAME/words.json) is kept by hand: its pieces live on flybywords.com.
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', 'public', 'studios');
const OK_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const said = [];

function read(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
function writeIfChanged(file, text) {
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : null;
  if (old === text) return false;
  fs.writeFileSync(file, text);
  return true;
}
function two(n) { return (n < 10 ? '0' : '') + n; }
function dayOf(ts) { const d = new Date(ts); return d.getUTCFullYear() + '-' + two(d.getUTCMonth() + 1) + '-' + two(d.getUTCDate()); }
function monthYear(ts) { return new Date(ts).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }); }
function isDay(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T12:00:00Z')); }
function text(v, max) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max); }

const studios = fs.existsSync(root) ? fs.readdirSync(root).filter(n => /^[a-z0-9-]+$/.test(n) && fs.statSync(path.join(root, n)).isDirectory()).sort() : [];
for (const studio of studios) {
  const dir = path.join(root, studio, 'art'), indexFile = path.join(dir, 'index.json');
  if (!fs.existsSync(dir)) continue;
  let index = { v: 1, pieces: [] };
  if (fs.existsSync(indexFile)) {
    try { index = read(indexFile); } catch (e) { said.push(studio + '/art/index.json cannot be read, so it was left alone'); continue; }
  }
  if (!index || typeof index !== 'object') index = {};
  index.v = 1;
  if (!Array.isArray(index.pieces)) index.pieces = [];
  // A line whose drawing has been taken out of the folder goes too.
  index.pieces = index.pieces.filter(p => p && typeof p.id === 'string' && fs.existsSync(path.join(dir, p.id)));
  const listed = new Set(index.pieces.map(p => p.id));
  const fresh = [];
  for (const name of fs.readdirSync(dir).sort()) {
    if (!name.endsWith('.qriousart.json') || listed.has(name)) continue;
    if (!OK_NAME.test(name)) { said.push(studio + '/art/' + name + ' was left out: its name may use letters, numbers, dots, dashes and underscores only'); continue; }
    let doc;
    try { doc = read(path.join(dir, name)); } catch (e) { said.push(studio + '/art/' + name + ' cannot be read, so it was left out'); continue; }
    if (!doc || doc.app !== 'qriousart' || typeof doc.v !== 'number' || !Array.isArray(doc.log)) { said.push(studio + '/art/' + name + ' is not a drawing from the Art room, so it was left out'); continue; }
    const made = Number(doc.created) || Date.now();
    fresh.push({ made, line: { id: name, title: text(doc.title, 80) || 'Untitled', date: monthYear(made), day: dayOf(made) } });
  }
  fresh.sort((a, b) => b.made - a.made);
  index.pieces = fresh.map(f => f.line).concat(index.pieces);
  for (const p of index.pieces) {
    if (isDay(p.day)) continue;
    try { const doc = read(path.join(dir, p.id)); if (Number(doc.created)) p.day = dayOf(Number(doc.created)); } catch (e) {}
  }
  const changed = writeIfChanged(indexFile, JSON.stringify({ v: index.v, pieces: index.pieces }, null, 2) + '\n');
  said.push(studio + ': ' + index.pieces.length + ' drawing' + (index.pieces.length === 1 ? '' : 's') + ' listed' + (fresh.length ? ', ' + fresh.length + ' new' : '') + (changed ? '' : ', nothing to change'));
}
console.log('The lists of published drawings: ' + (said.join('; ') || 'no studios') + '.');
