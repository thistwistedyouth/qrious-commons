# The Qrious Commons: the plan

Purpose: what the Commons is, how it is built, and the order of the work | Read when: every leg, and before planning anything new | Written: 8 Dec 2026, in a planning chat with Clive

## 1. What it is

**The Qrious Commons** (qriouscommons.com) is a place to make things by hand, and look after it together. People come to create and to share. It grows out of two of Clive's projects that already work: QriousArt (a drawing studio that replays every stroke, made for AJ) and Fly By Words (the non-AI words visualiser for songs).

Clive, 8 Dec: "I would like to build a place people want to come and create and share."

The name answers the tragedy of the commons (Garrett Hardin, 1968): a shared field ruined because everyone takes a little more than their share. Clive's worry about AI is that dilemma: everyone making whatever they want, using more than the problem needs. The Commons is the other answer, the one Elinor Ostrom showed (Nobel Prize in economics, 2009): a shared place can last when the people who use it keep a few rules together. Its working parts are her conditions, set out in section 5.

## 2. The names

- **The Qrious Commons**: the whole place. Spoken with "The", the address without it: qriouscommons.com.
- **A room**: one kind of making. The Art room, the Words room; later the Writing room, and others.
- **A studio**: one person's own space on the Commons, where what they made in the rooms is shown. Clive's studio is the first.
- **A piece**: one thing made in a room (a drawing, a song's flyby, a poem).
- **A creator hub**: a paid package, later: a studio set up on application, with its own look and address on our domain (name.qriouscommons.com to start).

Line under the name: "A place to make things by hand, and look after it together." (A first draft: Clive's to keep or change.)

## 3. Who and when

- **18+ and invite-only at launch** (Clive, 8 Dec: "yes totally"). Nobody can join yet. Visitors can look at the front door, the charter and Clive's studio, and can try a room on their own device, where what they make stays.
- **One main site with profiles, not copies** (Clive, 8 Dec). Nobody is sold a copy of the code to run themselves.
- **Creator hubs on our domain to start** (Clive, 8 Dec).
- AJ's own site, qriousart.com, stays exactly as it is, with its own rules. AJ is happy for her studio to be the model for the Art room (Clive, 8 Dec).

## 4. How it is built: one core, many rooms

The trick is to build the shared things once, so each new room only builds its making tool.

**The core** (built once, used by every room): the front door, studios, the timeline, sign-in, share links, the safety gates and held links, Report and Pause, plans and storage limits. A room never builds its own sign-in or its own moderation.

**The room contract** (`docs/ROOMS.md`, written in leg 1): the rules every room follows. A room says:
1. its id, name, one-line purpose and icon;
2. its kind: `built` (its making tool is on the Commons) or `linked` (its making tool lives on another of Clive's sites for now, and the Commons shows its pieces and opens it);
3. its making page;
4. what a piece is, as a saved file, with a version number at its top, so a piece made on day one still plays in every later version (QriousArt already keeps this rule);
5. a player that replays a piece, and a picture of it for the timeline;
6. which words in a piece another person will read, so the safety gates know what to read before anything is shared.

**Every piece is a performance.** QriousArt keeps every stroke on a clock; Fly By Words keeps every move on the song's clock. A Writing room can keep every keystroke, so a poem can be watched being written. If every room's pieces are steps on a clock, one player frame and one timeline serve them all.

**Rooms feed each other** (later): a drawing as a picture on a Fly By Words deck, a poem as a song's words, a piece of writing as a LineSwiper microbook.

**The foundation, decided for leg 1 only.** Leg 1 is plain files plus one small server file, as QriousArt is, because the only person signed in is Clive. Before leg 2 gives anyone else an account, Clive decides where accounts live: a small core of our own, or Fly By Words' WordPress accounts, which already have sign-up, profiles, artist pages, plans, founders and the gates. That choice is the biggest one in the project and is not made by a session.

## 5. Looking after it: the commons rules

Ostrom's conditions for a commons that lasts, as the Commons keeps them:
1. **A clear edge**: 18+, by invitation.
2. **Rules the members agree to**: the charter (`/charter/`), and the pledge, Code for humanity, on qriouscoding.com.
3. **Someone keeps watch**: a Report key on every shared piece; the safety gates read every word one person writes for another.
4. **Steps that start gently**: a word, then a warning, then a pause. Hide, never delete, so what happened is kept.
5. **A fair way to settle things**: a person, not a machine, decides; a member can ask for a decision to be looked at again.

**Taking something down, by layer.**
- A piece or a studio on the main site: held, hidden or paused from the keeper's desk. Fly By Words already holds a link until a person approves it; the Commons does the same.
- A creator hub: it lives on our hosting and our domain, and its creator has their own admin inside it but never the server's login or the code. One status line in our list shows "This studio is paused" with the work kept behind it. The last resort is suspending its hosting. A creator who leaves gets an export of their own work, never the code.
- Copies sold to run elsewhere cannot be taken down, which is why there are none.

**The law (not legal advice: a map).** A place where people share with each other is a user-to-user service under the UK Online Safety Act 2023. Before members can share, the Commons needs an illegal content risk assessment and a children's access assessment, kept and reviewed each year (Ofcom's guides: https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/quick-guide-to-online-safety-risk-assessments/). For a small service the person responsible can be Clive. 18+ by invitation keeps the children's side lighter, but the access assessment is still done. None of this applies to leg 1, where nobody but Clive can share anything.

**Two words that confuse.** "Commons" can sound free to all: the front door says it is a looked-after commons with a gate. It is not Creative Commons, the family of share-freely licences: the charter says who owns what (each maker owns their own work).

## 6. The order of the work

1. **Leg 1, the base site** (`docs/steps/01-the-base-site.md`, one leg, no stop): the front door, the charter, the room contract, the Art room (grown from QriousArt), the Words room (linked to Fly By Words), Clive's studio with his timeline, his keeper's sign-in, the upload. LIVE at qriouscommons.com.
2. Clive tries it and answers the questions it leaves; he decides where accounts live (section 4).
2a. **Relay 2, the Words room made on the device** (`docs/steps/02-the-words-room-on-the-device.md`, added 9 Dec on Clive's ask): the room changes from linked to built. Fly By Words' engine, player and making screens are copied in with the server taken out, so a flyby is made and kept on the maker's device and downloaded as a file, as a drawing is. Three legs, a stop after each. It needs no accounts, so it can run before or after the choice in step 2.
3. Publish from the Art room straight to his studio when signed in (today a drawing is published by putting its file in the project, as AJ does).
4. The Writing room: the first new room, built to the contract (keystrokes replayed; the safety gates on its words).
5. Accounts for invited members, Report and Pause, the keeper's desk; the two assessments (section 5) done before anyone shares.
6. Creator hubs, by application, with terms.

## 7. Rules carried from Clive's other projects

No em dashes. No keys or passwords in any file. Plain words for Clive, jargon explained the first time. No AI called by the site. Nothing loaded from another site except a link a person presses. Retire, do not delete. A piece made on day one still plays later. Every leg ends with the report in `CLAUDE.md` and a diary entry on qriouscoding.com.
