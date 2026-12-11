# Playbox

An ad-free browser game portal in the spirit of Poki: 19 games, no ads, no trackers, no accounts.

**Board and cards:** Chess, Connect Four, Reversi, Tic-tac-toe, Solitaire
**Arcade:** Snake, Flap, Breakout, Blocks, Invaders, Asteroids, Pong, Stack, Hop
**Puzzle:** 2048, Memory, Mines, Sudoku, Gems

## Run it

It is plain HTML and JavaScript with no build step. Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
```

## Layout

- `index.html`: home page, game view and shared styles
- `js/core.js`: shared shell for every game (sound synth, particles, pause, overlays, input helpers, best scores in localStorage)
- `js/<game>.js`: one file per game; each registers itself on `PB.G`
- `js/app.js`: home page grid, search, categories and `#game` routing

## Adding a game

Create `js/mygame.js`:

```js
PB.G.mygame = {
  name: 'My game', cat: 'Arcade', blurb: 'One line for the card.', help: 'How to play.',
  art: '<rect width="160" height="100" fill="#2e5bff"/>', // SVG for the 160x100 card
  start(h) { /* build into h.stage; use h.loop, h.keys, h.score, h.over ... */ }
};
```

then add a `<script src="js/mygame.js"></script>` tag before `js/app.js` in `index.html`.
