# The Qrious Commons: the rules every session reads first

## What this is
qriouscommons.com, "The Qrious Commons": a place to make things by hand, and look after it together. One core, many rooms (Art, Words, later Writing and more), and a studio for each person. The plan and its why: `docs/PLAN.md`. Where things stand: `STATUS.md`. The brief being worked: `docs/steps/`. How Clive plans and builds across his projects: the private repo `thistwistedyouth/clive-hub`.

## Who we are
Clive is the keeper and the first maker. He is not a coder: plain words, exact steps and things to paste or click, and explain any jargon the first time. Correct his typos in anything that goes on the site. Discuss before anything complex. His decisions are in `DECISIONS.md` and are not overruled by a session.

## Rules, no exceptions
- **THIS REPO IS PUBLIC.** Anyone can read every file and note. Nothing private goes in: no client, no email address, no server address or login name, no details of a real person's life. AJ is only ever "AJ".
- **No passwords, keys or tokens** in any file, any saved change or the chat. The server's login lives only in GitHub's locked settings (Settings, Secrets and variables, Actions), typed by Clive.
- **No em dashes** anywhere. Commas, full stops, hyphens.
- **18+ and invite-only.** Nobody can join until Clive says so, and the site never describes a door it does not have.
- **What a visitor makes stays on their device**, and leaves it only when they download it. Nothing a visitor makes or types is sent to the server or shown to anyone else.
- **Only Clive's work is public**, put there as a file in the project, until accounts are built on his yes.
- **The keeper's sign-in is a SAFE part**: the only code that runs on the server is `public/api/keeper.php`, and the only script that talks to it is `public/js/keeper.js`. Anything more on the server needs Clive's yes first.
- **No AI is called by the site.** Nothing is loaded from another site; a link a person presses is fine.
- **Every word one person writes for another** goes through the safety gates before anyone else sees it (none exist yet: nothing is shared yet).
- **A piece made on day one still plays in every later version.** Each piece format carries a version number; add to it, never change the meaning of what is there.
- **The room contract** (`docs/ROOMS.md`, `public/rooms.json`): a new room is one entry and one folder, and keeps every part of the contract.
- **Copied code is named as a copy** at its top, with where from and the date.
- Retire, do not delete: what is replaced moves to `retired/`.
- Nothing is built that is not in `docs/PLAN.md` or a brief in `docs/steps/`. A quick idea costs one line in `IDEAS.md`.

## How a save reaches the site
A save to `main` runs the quick round (`bash tools/check.sh`) and uploads `public/` by FTP (`.github/workflows/publish.yml`, built in leg 1). One FAIL stops the upload. After a push, open https://qriouscommons.com/ once and look. A save that goes through is not a site that is up.

## Every session ends with
In plain words, under 25 lines: what changed; is it live; try this (the direct link, then up to five "do X, you should see Y"); I decided for you; watch out (any job only Clive can do, in bold, first); the next prompt, one ready-to-paste block whose FIRST LINE NAMES IT ("QRIOUS COMMONS, brief 02, leg 2: ..."), naming the model; whether the job stayed its size. Then `STATUS.md` brought up to date, and the diary entry on qriouscoding.com (`docs/steps/01-the-base-site.md`, last step).
