# Brief 01: the base site

Purpose: the one leg that puts the Commons up at qriouscommons.com, with the Art room, the Words room and Clive's studio | Run by: one session, Opus, high, no stop | Written: 8 Dec 2026

## What Clive asked
"plan the first one leg relay that will get the base site up and working with art and fly by words in it and me as the main user like in AJ's studio"

## Read first
`CLAUDE.md`, then `docs/PLAN.md` (sections 1 to 5 are the why). The model for almost everything here is QriousArt: the public repo `thistwistedyouth/qrious-art`. Clone it into a scratch folder (outside this repo) and read its `CLAUDE.md`, `README.md`, `public/js/engine.js` (top), `public/api/aj.php` (top), `tools/check.sh`, `tools/stamp.sh`, `tools/build-index.js` and `.github/workflows/publish.yml`.

## What to build

### 1. The plumbing (copied from QriousArt, then renamed)
- `.github/workflows/publish.yml` and `.github/scripts/` copied from QriousArt, every `qriousart` and `qrious-art` changed to `qriouscommons` and `qrious-commons`, its address changed to https://qriouscommons.com/. The four settings Clive entered are named `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` and `FTP_FOLDER`, as on his other sites. If the upload says the login is missing or refused, the leg carries on and the report says so in bold.
- `tools/check.sh` (the quick round), `tools/stamp.sh`, `tools/build-index.js`, adapted. The quick round fails on: an em dash; anything that looks like a key or password; a page that loads a script or style from another site; any script but `js/keeper.js` asking the server anything; a piece file without its version number; a room in `public/rooms.json` missing any part of the room contract.
- Each part has a switch in one list (as `QA.SWITCHES` in QriousArt's `core.js`), so any part can be turned off with one word.

### 2. The front door (`public/index.html`)
- The name, The Qrious Commons, and the line under it: "A place to make things by hand, and look after it together."
- Three ways on, no more: **Clive's studio**, **Try a room** (Art and Words), **The charter**.
- A plain notice: "Invite only, 18 and over. Nobody can join yet." No form, no email box.
- THE LOOK, a session's choice and Clive's to change: common land at dusk. A green that is looked after, paths worn by use, a hand-made feel (pencil and paper textures drawn by code, not fetched). Use the frontend-design skill if listed. One screen, no scroll, on a phone held upright (390 by 664) and a computer (1280 by 800). Menu one tap away. Works with scripts off, by keyboard, with Less motion.

### 3. The charter (`public/charter.html`)
The five commons rules of `docs/PLAN.md` section 5, in plain words, as a draft ("not in force yet: nobody has joined"). Who owns what: each maker owns their own work; it is not Creative Commons. A link to the pledge, Code for humanity, on qriouscoding.com. The Department's voice may frame the title and the first line; every rule is plain.

### 4. The room contract (`docs/ROOMS.md` and `public/rooms.json`)
Write the contract from `docs/PLAN.md` section 4 as `docs/ROOMS.md`, then make `public/rooms.json` the one list of rooms, each entry carrying every part of the contract. The front door, the studio and the timeline read the list, so a new room appears by adding one entry and one folder. Two rooms now:
- `art`, kind `built`.
- `words`, kind `linked`.

### 5. The Art room (`public/rooms/art/`)
Grown from QriousArt's studio and replay: copy `engine.js`, the studio, the replay and the styles they need, NAMED AS A COPY with its date at the top of each file ("Copied on <date> from qrious-art, QriousArt by AJ, with thanks"). Keep: the papers, the brushes, layers, undo, the replay and the drawing file format with its version number (a drawing made on qriousart.com must open here). Leave behind: AJ's prompts, the egg, the doodles, the paper desk, lessons, pads, her sign-in and the locker (they are hers, or later rooms). A visitor can draw; what they make stays on their device and leaves it only when they download it. The room's page says so in one line.

### 6. The Words room (`public/rooms/words/`)
Fly By Words lives at flybywords.com (WordPress) and is not copied. For now the room is `linked`: a page that says what Fly By Words is in two lines, a key "Open Fly By Words" (to https://flybywords.com/), and cards for Clive's own songs and flybys read from `public/studios/clive/words.json`. A card opens the song on flybywords.com (its share address, `https://flybywords.com/?lv=<code>`). Nothing from flybywords.com is loaded into the page; a card's picture, if any, is a copy in this project.
To fill the list: if this session can read https://flybywords.com/artists/data or https://flybywords.com/explore/data, take Clive's own public songs from there. If it cannot, leave the list with one card (the Fly By Words front page) and add a job for Clive to send his song links.

### 7. Clive's studio (`public/studios/clive/`)
Like AJ's timeline on QriousArt: his name, one line about him (from his qriouscoding.com About page, nothing private), then his timeline: his published drawings (files in `public/studios/clive/art/`, listed by `tools/build-index.js`, each opening in the Art room's replay) and his Words cards, newest first, together. Until his first drawing is there, one example drawn by code stands in, labelled as an example.

### 8. The keeper's sign-in (`public/api/keeper.php`, `public/js/keeper.js`, `public/signin.html`)
AJ's sign-in from QriousArt, made Clive's: one account, nobody can sign up; the password chosen on the site the first time and kept on the server scrambled (never in the project or the chat); one cookie, HttpOnly, SameSite Strict, sent back to `api/` only. Signed in, Clive can Hide and Show his own pieces on his timeline. Nothing else. Hide, never delete. Its private files sit beside the site's folder, never in the project. Copy its reset note into the README. A SAFE part: it is the only code that runs on the server.

### 9. The words
README.md: what it is, what is where, how Clive puts a drawing in his studio (draw, download, upload to `public/studios/clive/art/` on GitHub, save), how to hide a piece, the forgotten password, the switches.

## Done when
- The quick round passes, and the save to `main` uploads (or the report says in bold why not).
- https://qriouscommons.com/ shows the front door, and the charter, the two rooms and Clive's studio open from it.
- A drawing made in the Art room downloads, and the same file put in his studio's folder shows on his timeline and replays.
- A drawing file from qriousart.com opens in the Art room's replay.
- The sign-in page asks for a password to be chosen (it must not be chosen by the session: Clive does it straight after the upload).
- Pictures taken in a test browser at 390 by 664 and 1280 by 800, and LOOKED at.
- `STATUS.md`, `DECISIONS.md` (only Clive's decisions), `IDEAS.md` made true.

## Not in this leg
Accounts for anyone but Clive. Sharing between people. Report and Pause. Creator hubs. The Writing room. Publishing straight from the Art room. Any AI.

## Last step: the diary on qriouscoding.com
Clone `thistwistedyouth/qrious-coding` into a scratch folder, read its `CLAUDE.md`, and add one journal entry (`kind: leg`, `project: qrious-commons`) with one picture checked for anything private; make the Qrious Commons bench card's `now:` and `true:`, its `link:` once the site is live, its board line and its jobs true; run its `node tools/check.mjs`; push once.
