# Plan: Biskut Box (বিস্কুট বক্স)

A digital version of the game in the reel (`docs/snapgram.io_j6pn76t1ztdd.mp4`): **Dots and Boxes, where a card decides how many lines you draw, and every box holds a cookie.**

Status: steps 1 to 4 are built, and most of step 5. See "Build steps" for what is left.

## 1. What the reel shows

Two players sit at a whiteboard with a grid of dots, a cookie in every square, a stack of number cards (UNO cards) and one marker each.

1. The player draws a card. It shows a number.
2. They draw exactly that many lines, each joining two neighbouring dots.
3. When a line closes a square, they take its cookie and mark the square: pink **O** or black **X**.
4. The turn passes to the other player, **even if a square was closed**. (In classic Dots and Boxes, closing a square gives another go.)
5. When every square is closed, the most cookies wins.

The board is **4 × 5 squares (4 rows, 5 columns): 20 cookies, 49 lines**. Board sizes in this document are always rows × columns.

### The full game, turn by turn

| Turn | Time | Player | Card | Cookies won |
|---|---|---|---|---|
| 1 | 0:00 | O | 4 | 1 |
| 2 | 0:06 | X | 6 | 2 |
| 3 | 0:16 | O | 1 | 0 |
| 4 | 0:20 | X | 5 | 1 |
| 5 | 0:30 | O | 4 | 1 |
| 6 | 0:39 | X | 4 | 2 |
| 7 | 0:53 | O | 3 | 1 |
| 8 | 1:02 | X | 4 | 2 |
| 9 | 1:12 | O | 1 | 0 |
| 10 | 1:17 | X | 2 | 1 |
| 11 | 1:24 | O | 4 | 2 |
| 12 | 1:37 | X | 6 | **4** |
| 13 | 1:52 | O | 5 | 3 |
| | | | **49 lines** | **X wins 12 to 8** |

The cards add up to exactly 49, the number of lines on the board, so this record is consistent. The numbers come from the audio, checked against the lines drawn. Turn 9 sounds like "six" in an automatic transcript, but only one line is drawn.

### Why it is fun to watch
- The **card reveal**: a groan for a 1, a cheer for a 6.
- **Chains**: one big card clears several cookies at once (turn 12).
- **Counting aloud**: "one, two, three, four".
- **Praying** that the other player draws a low card.

The digital game should keep all four.

## 2. Rules for our version

**Same as the reel**
- Draw a card, then draw exactly that many lines.
- Closing a square wins its cookie. One line can close two squares.
- The turn always passes once the card is used up.
- Most cookies wins.

**Players and board size can be changed**

| Setting | Default | Options |
|---|---|---|
| Players | **2** | 2, 3 or 4 |
| Board | **4 × 5** | Small 3 × 4, Medium 4 × 5, Large 5 × 6 |

| Board | Cookies | Lines | Turns in a game, all players together |
|---|---|---|---|
| Small 3 × 4 | 12 | 31 | about 9 |
| **Medium 4 × 5** | 20 | 49 | about 14 |
| Large 5 × 6 | 30 | 71 | about 21 |

With 4 players, Small gives each person only about 2 turns, so the setup screen suggests Large for 3 or 4 players. It is only a suggestion: any combination can be played.

**Not shown in the reel, so these are our choices**

| Question | Choice |
|---|---|
| Cards or dice? | **Our own cards, numbered 1 to 6.** Not UNO cards and not dice. Only 1 to 6 appear in the reel. |
| How are they drawn? | From a shuffled deck of 24 (four of each), reshuffled when empty, so luck evens out. |
| Card is bigger than the lines left? | **Not accepted.** Only a card equal to or lower than the lines left can be played. A bigger one is shown as too big, nothing is drawn, and the turn passes. |
| Tie for the most cookies? | A draw between those players: "Cookies shared!" |
| Who starts? | **High card starts.** Each player draws a card and the highest goes first. Players tied for highest draw again. These cards go back and the deck is shuffled before play. |
| Who is next? | Turns go round in seat order from the starter. |
| Who starts a rematch? | The player with the fewest cookies last time. If tied, whichever of them comes soonest after the last starter in turn order. |
| Undo? | No. A line needs a clear tap, and a mis-tap that hits no line does nothing. |

### Is it more than luck, and is it fair?
I simulated thousands of games using a simple strategy: close the cheapest square, otherwise avoid setting one up.

- **Skill matters.** With 2 players on 4 × 5, the simple strategy beats random lines about 100% of the time, whoever starts.
- **Seat order matters little.** The table shows how often each seat wins outright when everyone uses the same strategy on 4 × 5, with the 24-card deck (1,000 games per row, so differences of a few points are noise):

| Players | Wins by seat, first to last | Draws |
|---|---|---|
| 2 | 40%, 39% | 21% |
| 3 | 28%, 29%, 22% | 21% |
| 4 | 22%, 25%, 19%, 15% | 19% |

The last seat does slightly worse with 3 or 4 players on this board. High card starts and the rematch rule stop it always being the same person.

About one game in five is a draw. If that feels too common in playtesting, add a golden cookie worth 2. That makes a 2-player draw impossible, but 3 or 4 players could still tie.

## 3. First version (MVP)

**In**
- **2 to 4 players on one phone**, sitting side by side and taking turns. No online play and no database. The default is 2, as in the reel.
- **Three board sizes.** The default is 4 × 5.
- **Our own card design**, numbered 1 to 6.
- **Computer players**: any seat except the first can be a computer. Easy bot (random lines) and Normal bot (closes the cheapest square, otherwise avoids setting one up).
- Screens: Home, Setup, High card, Game, Result.
- Sound effects with a mute button, and vibration where supported.
- Works offline, installs to the home screen, deploys to GitHub Pages.

**Later**
- Custom board sizes.
- Special cards (skip, steal a cookie, wild), golden cookie, cookie themes.
- Hard computer player.

## 4. Screens

### Home
Title, **New Game**, **Continue** when a game was left unfinished, a three-step "How to play", mute.

### Setup
- **Players:** 2, 3 or 4. Each seat has a name and is a person or a computer (Easy or Normal).
- **Board:** Small, Medium or Large, each with a small picture.
- **Start.** The last settings are remembered, so a repeat game is two taps.

### High card
Each player draws one card. The highest is highlighted and that player starts. Computers draw by themselves.

### Game (portrait)
```
┌──────────────────────────┐
│  O  You  🍪 3    🍪 5  X │  scores, active player highlighted
│                          │
│   •──•  •  •  •  •       │
│   │O │🍪 🍪 🍪 🍪       │  board: 4 × 5, fills the width
│   •──•  •  •  •  •       │
│    …                     │
│                          │
│     ┌───┐                │
│     │ 4 │  Lines left:   │  card and countdown
│     └───┘   ● ● ○ ○      │
└──────────────────────────┘
```

With 3 or 4 players, the score bar shows all of them in turn order in equal columns.

**One turn**
1. The active player's side lights up. They flip the top card of the deck: drag it sideways and it turns with the finger, or tap it. Let go before halfway and it falls back face down.
2. Open lines show faintly. The player taps between two dots, and the line is drawn in their colour.
3. The count goes up with each line: "1, 2, 3…".
4. Closing a square makes the cookie fly to the player's score and leaves their mark.
5. When no lines are left, there is a short pause and the turn passes.

**Touch:** on a 360 px wide phone a square is about 64 px on Medium and about 54 px on Large. The nearest open line to the tap is chosen, with a small dead zone around the dots and the square centres. No precise aiming needed.

**Accessibility:** players are told apart by mark as well as colour: pink O, black X, blue triangle, green star. Lines can be reached and drawn by keyboard. Reduced-motion settings are respected.

### Result
Winner, final ranking and cookie counts, each player's stack of cookies, biggest single turn, **Rematch**, **Home**, **Share**.

## 5. Look and sound
- Whiteboard background, hand-drawn wobbly marker lines, one colour per player.
- Round, warm biscuits drawn in SVG with a small bite animation when won.
- Sounds: card flip, marker squeak, cookie crunch, win jingle.
- **Our own cards:** the size and shape of a playing card, with a white edge, a coloured middle, a big number on a biscuit and the number again in two corners. The back has a cookie pattern. Higher numbers get a warmer colour, and a 6 gets a small sparkle.
- **Our own game name too.** UNO is a trademark, so no UNO name, logo or card art.
- The reel shows real people and belongs to its creator, so nothing from it goes into the game.

## 6. Technical plan

Built on the Cap Flick codebase, keeping its features and style:

- **Full screen** when a game starts, and back to normal on Setup and Home. iPhone Safari does not allow this in the browser, so there it works when the game is opened from the home screen icon.
- The Home, Setup, Game, Results flow, with quit confirmation and confetti.
- The green table look, shared colours and fonts, and reduced-motion support.
- `npm run check`, a self-check script that needs no test library.

Added for Biskut Box: home screen icon and offline play (`public/`), sounds, saved settings, and Continue.

No new runtime packages are needed. The board is a single SVG.

### Files
```
src/game/types.ts, constants.ts   shared types, sizes, player colours, timings
src/game/board.ts                 lines and squares, and which line a tap means
src/game/deck.ts                  shuffle and draw
src/game/engine.ts                the rules
src/game/ai.ts                    Easy and Normal bots
src/game/storage.ts               settings, mute, unfinished game
src/game/sound.ts, share.ts       sounds and vibration, ranking and share text
src/components/*Screen.tsx, GameSetup.tsx, GameBoard.tsx, GameResults.tsx   screens
src/components/Board.tsx, Card.tsx, Cookie.tsx, Mark.tsx, ScoreBar.tsx, FlyingCookie.tsx
scripts/check-engine.ts           all rule checks (npm run check)
```

### Game state
```ts
type Player = number;              // seat, 0 to playerCount - 1

interface Game {
  playerCount: number;             // 2 to 4, default 2
  rows: number;                    // default 4
  cols: number;                    // default 5
  lines: (Player | null)[];        // who drew each line (49 on 4 × 5)
  boxes: (Player | null)[];        // who won each cookie (20 on 4 × 5)
  starter: Player;                 // needed for the rematch rule
  turn: Player;
  phase: 'draw' | 'lines' | 'toobig' | 'over';
  card: number | null;
  linesLeft: number;
  deck: number[];
  turnLines: number[];             // lines of the current or last turn
  turnWon: number;                 // cookies won in that turn
  bestTurn: number[];              // biggest single turn per player
}
```

The rules are plain functions with no React, timers or hidden randomness (the random source is passed in), so they are easy to test. Nothing in them assumes 2 players or a 4 × 5 board: lines = rows × (cols + 1) + cols × (rows + 1). Scores are counted from `boxes`, not stored separately.

## 7. Build steps

Each step leaves something that works.

- [x] 1. **Rules**, with checks. The reel's 13 turns replay line by line to the same final board and 12 to 8 score.
- [x] 2. **Playable board.** Setup, high card, board, cards and scores. Played to the end with 2, 3 and 4 players on every board size at phone size.
- [x] 3. **Computer players.** Normal beat Easy in 100 of 100 simulated games (target: 95).
- [x] 4. **Feel.** Card flip, marker lines, flying cookies, counting, sounds, vibration, results.
- [ ] 5. **Release.**
  - [x] Name, icons, manifest, README, offline play.
  - [x] Share the result as text. A picture card can come later.
  - [ ] Play it on a real iPhone and a real Android phone.
  - [ ] Check that no other game or app uses the name.
  - [ ] Choose the repository and deploy.

Playtest with real people before release. Watch for mis-taps, slow turns and too many draws.

## 8. Risks

| Risk | Plan |
|---|---|
| Tapping the wrong line on a small screen | Nearest-line tapping, large targets, tested in step 2 |
| Less exciting than real cookies | Put the effort into the card flip and cookie animation (step 4) |
| A run of low cards feels unfair | Shuffled deck instead of pure chance |
| Too many draws | Golden cookie worth 2 |
| Long waits with 4 players | Quick turn changes, and suggest Large so everyone gets about 5 turns |

## 9. Decisions

**Decided**
- The name is **Biskut Box (বিস্কুট বক্স)**. Still to do before release: check that no other game or app uses it.
- Our own cards, numbered 1 to 6. No UNO cards and no dice.
- High card starts.
- Everyone plays on one phone, side by side. No online play and no database.
- Near the end, a card bigger than the lines left is not accepted and the turn passes.
- The number of players can vary. The default is 2.
- The board size can vary. The default is 4 × 5.

**Still open** (the plan uses the first option unless you say otherwise)
1. **Limits?** Up to 4 players and three board sizes, or more?
2. **Language?** English, Bangla, or both?
3. **Repository?** The code still points to the `jutai` repository on GitHub. Merging to `main` there replaces the live Jutai page.
