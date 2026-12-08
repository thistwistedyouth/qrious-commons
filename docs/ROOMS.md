# The room contract

Purpose: the rules every room follows, and how to add a room | Read when: you are adding or changing a room

A room is **one entry** in `public/rooms.json` and **one folder** in `public/rooms/`. Nothing else in the core changes: the menu, the front door, the studio timeline and the quick round all read the list.

The quick round (`tools/check.sh`) fails if a room breaks any rule below, or if a room folder has no entry.

## What a room says (its entry in rooms.json)

| Part | Field | Rule |
|---|---|---|
| 1 | `id`, `name`, `purpose`, `icon` | The id is small letters, numbers and dashes, and is the folder's name. The purpose is one line. The icon is a name `public/js/core.js` knows (`pencil`, `words`), or it draws a plain dot. |
| 2 | `kind` | `built`: the making tool is on the Commons. `linked`: the making tool lives on another of Clive's sites for now, and the Commons shows its pieces and opens it. |
| 3 | `page`, `make` | `page` is the room's front page on this site (`rooms/<id>/`). `make` is the making page: a page on this site for a built room, an https address for a linked one. |
| 4 | `piece` | `what` a piece is in plain words; `file`, its file ending; `version`, the format's version number today; `versionAt`, the name of the field inside a piece that holds its version; `madeBy`, the name the piece carries for its maker tool; `list`, the file inside a studio that lists this room's published pieces. |
| 5 | `player`, `picture` | `player` replays one piece; it must hold `{id}` and may hold `{studio}`. `picture.by` is `script` (the room draws the picture from the piece, and names its scripts in `picture.scripts`) or `file` (the timeline draws a plain titled card). `example` is optional: a title and a player the studio shows when the room has no pieces yet. |
| 6 | `words` | The fields in a piece that another person will read (a title, a name). The safety gates will read these before anything is shared. An empty list if there are none. |

## The rules behind the fields

- **A piece is a performance.** It is steps on a clock, never a finished picture, so it can be replayed.
- **A piece made on day one still plays later.** Every piece carries its version number. A player must open every older version. To change a format, add to it and raise the number; never change what an old number means.
- **A room never builds its own sign-in or its own moderation.** Those belong to the core. A room's pages load `js/core.js` and, if they show published pieces, `js/keeper.js`.
- **What a visitor makes stays on their device.** A room sends nothing a visitor makes or types to the server.
- **Nothing is loaded from another site.** A linked room is a link a person presses, not a frame or a script.
- **A published piece is a file in the project.** It lives in `public/studios/<studio>/`, and the room's `list` file there names it. For the Art room the list is built by `tools/build-index.js`; for the Words room `words.json` is written by hand.

## The picture script (for `picture.by: script`)

The last script named sets `QC.pictures.<id>`, a function `(piece, done)` that gives `done` a canvas or an image to show, or nothing. See `public/rooms/art/picture.js`.

## The two rooms today

- **art** (built): drawings in QriousArt's own format (`app: "qriousart"`, `v: 1`), unchanged, so a drawing made on qriousart.com opens here and the other way round.
- **words** (linked): Fly By Words. Each published song is a line in the studio's `words.json` (`v: 1`), with the id that flybywords.com gives it.

## Adding a room

1. Make `public/rooms/<id>/index.html`, its front page.
2. Add its entry to `public/rooms.json` with all six parts.
3. Add a switch for it in `public/js/core.js` if it should be able to be turned off.
4. Run `bash tools/check.sh`.
