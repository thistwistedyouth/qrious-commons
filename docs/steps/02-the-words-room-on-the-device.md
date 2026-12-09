# Brief 02: the Words room, made on the device

Purpose: turn the Words room from a link to flybywords.com into a real room on the Commons, where a song's words are set flying by hand, on the maker's own device | Run by: relay 2, three legs, Opus, high, a stop for Clive after each | Written: 9 Dec 2026

## What Clive asked
"can we look at installing flybywords studio into the commons as a whole room?" Then, to the three ways it could be done (made on the device; the playground only; the whole thing with accounts): "Yes, write it", for the first.

## The idea in plain words
The Art room works like this: you draw, it stays on your device, you download a file, and Clive's finished pieces are files in his studio folder. The Words room will work the same way. You paste a song's words, choose the song from your own device, tap along to put the words in time, choose a look, and download a flyby file. Clive's finished flybys go in his studio as files and play on his timeline.

Nothing a visitor makes or types is sent to the server. A visitor's song is never uploaded: the page plays it straight from their device. So no new server code, no accounts, and no rule of `CLAUDE.md` changes.

## BEFORE LEG A RUNS: two things only Clive can say (write his answers in `DECISIONS.md`)
1. **Fly By Words' code home is private; this one is public.** The parts copied here (the engine that draws, the looks, the player, the making screens) would be readable by anyone, with their notes. They are already sent to every visitor of flybywords.com as scripts, so nothing secret is in them, but putting them in a public code home is Clive's yes to give. If the answer is no, this brief does not run.
2. **A published flyby needs its song beside it, in the open.** For a flyby to play on Clive's timeline, the song's sound file sits in his studio folder in this public project, where anyone can download it. Yes for his own songs, or no (then his timeline keeps today's links to flybywords.com, and only the making tool and file player are built).

## What was found (9 Dec, by reading Fly By Words on Clive's computer; nothing was run)
- Fly By Words is a WordPress plugin: about 2.7 MB of scripts in 143 files, and 23 files of server code for accounts, song uploads, share links, the safety gates and held links.
- The part that draws does not need WordPress. `assets/lvm-core.js` (the contract: words, timing, the recorder, the stage) already runs in plain node for its tests. `assets/lvm-player.js` draws from the song's clock. The pieces (`assets/pieces/`, 82 files: backdrops, lights, words, effects) and `assets/looks.js` are one file each and load from a folder. `assets/lvm-timing.js` reads and writes LRC and SRT as plain text.
- The making page, `assets/lvm-studio.js`, touches WordPress in only a few places: its settings arrive as one object (`LVM_CFG`), and saving, uploading and sharing go to the server. Those are the places to replace with "keep it on this device" and "download a file".
- A flyby is already ONE versioned record (`lvm_doc`, with `v`), and old versions are brought up to date by steps. That is the Commons' own rule for a piece.
- Sizes: the core, player, pieces, looks and timing are about 920 KB together. The making page is about 250 KB more. The two mixing desks are about 280 KB more.
- NOT CHECKED, and leg A's first job: that the player really draws on a plain page with no WordPress behind it.

## What is left out, on purpose
The front page's playground and the Live desk; the song flight (the game) and scoreboards; share links, held links and reports; accounts and My songs; the artist pages; Give a song. Each is a line in `IDEAS.md` if Clive wants it later. The safety gates are not copied: nothing here is shared by one person with another yet, and when it is, the gates belong to the core, not to a room (`docs/PLAN.md`, section 4).

## Rules for all three legs
- Every rule in `CLAUDE.md` holds. Read `docs/ROOMS.md`: the room keeps all six parts of the contract and changes from `linked` to `built`.
- **Copy, do not rewrite.** Copied files keep their names and their `LVM` name inside the code, as the Art room keeps `QA`, so a later fix on Fly By Words can be copied across. Each carries the copy line at its top ("Copied on <date> from fly-by-words, Fly By Words by Clive"), and `public/rooms/words/SOURCE.md` lists each file, the save of Fly By Words it came from, and each change made.
- **Read Fly By Words' own rules first**: its `CLAUDE.md` and `lyric-video-maker/CLAUDE.md` (on Clive's computer; the session asks for the folder). Three of its rules come across whole:
  - THE SONG'S CLOCK: everything drawn is worked out from the song's time, never from frames counted. The same moment always draws the same picture.
  - FLASHING: nothing in a flyby flashes today, and nothing new may. Its three limits stay as the backstop.
  - LESS MOTION: every piece has its still form, and the Commons' own Less motion switch sets it.
- **The piece format is Fly By Words' own record, unchanged**, inside a small wrapper that says what it is: `{ "app": "flybywords", "v": <the record's own version>, "title", "by", "song": { "file", "length" }, "doc": { ...the record... } }`. File ending `.flyby.json`. Never change the meaning of a field; add only.
- **The song is never inside the flyby file.** It is a sound file of its own. On a visitor's device it is kept by the browser on that device only, with a way to forget it.
- **Nothing is loaded from another site**, and no script but `js/keeper.js` asks the server anything.
- **The size rule changes once, in leg A, and the quick round says so in words**: the site's own files stay under 500 KB NOT COUNTING a room's own engine; a room's folder may hold up to 1,500 KB, and its engine is loaded only by that room's pages, never by the front door, the charter or the studio page (the timeline loads a room's picture script only when a piece of that room is on show). The front door's first load must not grow.
- Each part gets a switch in `QC.SWITCHES`: `wordsplay`, `wordsmake`, `wordsdesk`.
- The quick round runs before the one push of each leg. Pictures at 390 by 664 and 1280 by 800, looked at.

## Leg A: the player, and Clive's first flyby on his timeline
1. THE PROOF, FIRST, IN A SCRATCH FOLDER: a plain page that loads `lvm-core.js`, the pieces, `looks.js` and `lvm-player.js`, with a record written by hand and a short sound file, and draws. If it cannot be made to draw in about an hour without changing how the engine works, STOP, push nothing, and say in the report what stood in the way.
2. Copy the engine into `public/rooms/words/`: the core, the player, `lvm-clean.js`, `looks.js`, and the pieces a flyby can use (backdrop, light, words, fx, picfx, mangle, textfx; not the chaos pads). Leave out anything that fetches from the server, and say so in `SOURCE.md`.
3. `public/rooms/words/play.html`: plays one flyby. Three ways in, as the Art room's replay has: `?studio=clive&piece=<id>` (a published one), a file and its song chosen from the device, and `?example=1`. Play, Pause, a place bar, the title and whose it is, and a way back.
4. THE EXAMPLE: a short flyby with no song, made of the Commons' own line ("A place to make things by hand, and look after it together"), on the engine's silent clock. It stands on a timeline when a studio has no flyby of its own, marked as an example.
5. PUBLISHED FLYBYS: `public/studios/<studio>/words/<id>.flyby.json` with its song beside it (`<id>.mp3` or `.m4a`), listed in `words/index.json` by `tools/build-index.js`. The quick round checks each has its version, its song file, and is under the 12 MB a piece may be.
6. THE ROOM'S ENTRY in `public/rooms.json`: `kind: built`; the player; `picture.by: script` with a small picture script that draws one still moment of the flyby; `words`: the title, the name it is by, and every line of the lyrics.
7. CLIVE'S THREE SONGS ON flybywords.com stay on his timeline as they are today, as links. `words.json` is kept for them and the timeline shows both kinds, newest first. Nothing already showing is lost.
8. The Words room's front page says what works today: play the example, open a flyby file. It still offers the link to flybywords.com for making, until leg B.
9. `docs/ROOMS.md`, `README.md` (how Clive puts a flyby and its song in his studio, by exact clicks on GitHub), `STATUS.md`.

**Done when:** the example plays on the live site on a phone and a computer; a flyby file with its song, put in Clive's studio folder, shows on his timeline with a picture and plays; the front door loads no more than before; the quick round passes.

**STOP for Clive:** he plays the example on his iPhone and says whether it stays.

## Leg B: the maker
1. `public/rooms/words/make.html`, from Fly By Words' making page, with the server taken out. The steps, in its own order and words where they fit: WORDS (paste them), SONG (choose it from this device; it is not uploaded, and the page says so beside the key), SYNC (tap along; and bring in timings from an LRC or SRT file), LOOK (choose a ready-made look), then DOWNLOAD.
2. KEPT ON THIS DEVICE: drafts, and the song, in the browser's own store on the device (as the Art room keeps drawings), listed on the room's front page under "On this device", each with Open, Download file and Delete (a two-step confirm, never the browser's own box).
3. DOWNLOAD gives the `.flyby.json` file. The page says plainly that the song is a separate file and is needed to play it.
4. OPEN A FLYBY FILE brings one back in for more work, with its song chosen again from the device.
5. The room's front page now leads with "Make a flyby". The link to flybywords.com stays, lower down, as where the full studio lives.
6. Works by keyboard alone and on a phone held upright. With scripts off the page says what it needs, in plain words.

**Done when:** on the live site, on a phone, words pasted, a song chosen, tapped into time and given a look can be played back, downloaded, opened again, and (put in Clive's studio folder with its song) played from his timeline.

**STOP for Clive:** he makes one flyby on his iPhone from start to download, and says what to change.

## Leg C: the desk (only if Clive asks for it after leg B)
The Mixer's strips (`lvm-strips.js`): shape a look by hand, with Shuffle, Undo and Reset, saved in the flyby. The artist's own pictures on a look, chosen from the device and never uploaded, are a brief of their own (a picture inside a published piece is a new kind of thing another person sees).

## Each leg ends with
The report in `CLAUDE.md`; `STATUS.md`; and the diary on qriouscoding.com as brief 01's last section says (`kind: leg`, `project: qrious-commons`, one picture checked for anything private, the bench card, the board line and the jobs made true, its quick round, one push).
