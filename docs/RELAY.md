# The relay

Purpose: how the legs run and the prompt that starts the next one | Read when: you were started as a leg

## Relay 1: one leg, no stop

| Leg | Brief | What it does | Model |
|---|---|---|---|
| 1 | `docs/steps/01-the-base-site.md` | The front door, the charter, the room contract, the Art room, the Words room, Clive's studio, his sign-in, the upload. Live at qriouscommons.com. | Opus, high |

It is a big leg for one session: most of it is copied from QriousArt, which was built in one sitting. If the session runs short, it saves what works, pushes, and says in its report what is left, as brief 01b.

After it, Clive's three jobs, in this order: choose his password at https://qriouscommons.com/signin.html straight after the first upload; open the site on his phone and say what to change; decide where accounts will live before leg 2 (`docs/PLAN.md`, section 4).

## The prompt to paste (Clive: copy everything in the box into a new Claude Code session on the qrious-commons repo)

```
QRIOUS COMMONS, relay 1, leg 1: the base site, with the Art room, the Words room and Clive's studio

You are the one leg of relay 1 of The Qrious Commons (qriouscommons.com). Read CLAUDE.md, then docs/PLAN.md, then build everything in docs/steps/01-the-base-site.md, in that order, without stopping to ask. Clone the public repo thistwistedyouth/qrious-art into a scratch folder outside this repo as the model for the Art room, the sign-in and the upload. Run the quick round, push to main once, wait for the upload, then open https://qriouscommons.com/ and look. Do not choose the keeper's password: Clive does that himself straight after the upload. Last step: the diary entry on qriouscoding.com, as the brief's last section says. End with the report in CLAUDE.md.
```

## Relay 2: the Words room made on the device (three legs, a stop for Clive after each)

| Leg | Brief | What it does | Model |
|---|---|---|---|
| A | `docs/steps/02-the-words-room-on-the-device.md`, leg A | Proves Fly By Words' engine draws on a plain page, copies it in, builds the player, an example, and published flybys on Clive's timeline. STOP: Clive plays the example on his iPhone. | Opus, high |
| B | the same brief, leg B | The maker: words, a song from the device, tap to sync, a look, download a file. STOP: Clive makes one flyby on his iPhone. | Opus, high |
| C | the same brief, leg C | The desk, only if Clive asks. | Opus, high |

Before leg A: Clive's two answers at the top of the brief, written in `DECISIONS.md`. It needs no accounts, so it does not wait for the choice of where accounts live.

## The prompt to paste for relay 2, leg A (Clive: copy everything in the box into a new Claude Code session on the qrious-commons repo)

```
QRIOUS COMMONS, brief 02, relay 2, leg A: the Words room's player, with Fly By Words' engine copied in

You are leg A of relay 2 of The Qrious Commons (qriouscommons.com). Read CLAUDE.md, STATUS.md, DECISIONS.md, docs/ROOMS.md, then docs/steps/02-the-words-room-on-the-device.md. First check DECISIONS.md holds Clive's yes to both questions at the top of that brief; if it does not, ask him those two questions in plain words and stop. Fly By Words is on this computer: ask for its folder, read its CLAUDE.md and lyric-video-maker/CLAUDE.md, and change nothing there. Do the proof in a scratch folder first, as the brief says, and stop with a report if it fails. Then build leg A only, run the quick round, push to main once, wait for the upload, open https://qriouscommons.com/ and look at phone and computer size. Last step: the diary entry on qriouscoding.com. End with the report in CLAUDE.md, and stop for Clive.
```
