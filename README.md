# The Qrious Commons

A place to make things by hand, and look after it together. https://qriouscommons.com/

Rooms for making (Art, Words, and more to come), a studio for each person, and a charter everyone keeps. 18 and over, by invitation. Nobody can join yet: for now only Clive's work is on show, and anyone can try a room with no account.

From the Department of Qrious Threads. The Art room is a copy of QriousArt, AJ's studio, with thanks. The Words room opens Fly By Words.

## What is where

| Where | What |
|---|---|
| `public/` | The site, exactly as it is uploaded. |
| `public/index.html`, `charter.html`, `signin.html` | The front door, the charter, the keeper's sign-in. |
| `public/rooms.json` | The one list of rooms. `docs/ROOMS.md` is the contract each room keeps. |
| `public/rooms/art/` | The Art room: its front page, the drawing studio and the replay. |
| `public/rooms/words/` | The Words room: opens Fly By Words and shows Clive's songs. |
| `public/studios/clive/` | Clive's studio: his page, his drawings (`art/`) and his list of songs (`words.json`). |
| `public/js/core.js` | The core every page loads: the switches, the menu, the rooms list. |
| `public/api/keeper.php`, `public/js/keeper.js` | The keeper's sign-in. A SAFE part: the only code on the server, and the only script that talks to it. |
| `tools/check.sh` | The quick round. Run it before every save: `bash tools/check.sh`. |
| `docs/PLAN.md`, `STATUS.md`, `DECISIONS.md`, `IDEAS.md` | The plan, where things stand, what Clive has decided, parked ideas. |
| `retired/` | Things taken out of use. Nothing is deleted. |

Every save to `main` uploads `public/` to the site (`.github/workflows/publish.yml`). The server's login lives only in GitHub's locked settings.

## Clive: putting a drawing in your studio

1. Draw it in the Art room on the site.
2. Press **Download file**. You get a file whose name ends `.qriousart.json`.
3. On GitHub, open the folder `public/studios/clive/art/`, press **Add file**, then **Upload files**, drop the file in, and press **Commit changes**.
4. Wait about two minutes. It is on your timeline, and it replays.

To take a drawing down for good, move its file to `retired/`.

## Clive: adding a song to your studio

Open `public/studios/clive/words.json` on GitHub, press the pencil, and add one line like the others: the song's share code from flybywords.com (the letters after `?lv=` in its link), its title, the name it is under, and the day.

## Clive: hiding a piece

Sign in at https://qriouscommons.com/signin.html, go to your studio, and press **Hide** on the piece. It is kept safe, and **Show** brings it back. Only you see hidden pieces.

## If the keeper's password is forgotten

In the host's File Manager, open the folder `qriouscommons-private` (beside the site's folder, not inside it) and delete `password.php` and `signins.php`. The sign-in page then asks for a new password to be chosen. Do it straight away, as the first person to open the page chooses it.

## The switches

At the top of `public/js/core.js`. Change `true` to `false` to turn one off; nothing is deleted.

| Switch | What it turns off |
|---|---|
| `charter` | The charter page. |
| `art` | The Art room. |
| `words` | The Words room. |
| `studio` | Clive's studio and its timeline. |
| `signin` | The keeper's sign-in, and Hide and Show. |
| `artzoom` | Zoom into, in the Art room. |
| `artblend` | The Blender and Smudge, in the Art room. |
