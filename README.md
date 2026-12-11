# Playbox

An ad-free site of classic games you could play at a real table: no ads, no trackers, no accounts.

**Board:** Chess, Connect Four, Tic-tac-toe
**Cards:** Solitaire
**Puzzle:** Sudoku, Memory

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
  name: 'My game', cat: 'Board', blurb: 'One line for the card.', help: 'How to play.',
  art: '<rect width="160" height="100" fill="#2e5bff"/>', // SVG for the 160x100 card
  start(h) { /* build into h.stage; use h.loop, h.keys, h.score, h.over ... */ }
};
```

then add a `<script src="js/mygame.js"></script>` tag before `js/app.js` in `index.html`.

## Credits

Chess pieces by Uray M. János (2013–2018), based on the Wikimedia Commons chess set, licensed [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

The chess computer is [Stockfish](https://stockfishchess.org) 19, lite single-threaded WebAssembly build from [stockfish.js](https://github.com/nmrugg/stockfish.js) by Nathan Rugg, in `js/sf/`. It is licensed GPL v3 (see `js/sf/COPYING.txt`); source code is available at those links.

Daily Word uses word lists from [SCOWL](http://wordlist.aspell.net/) via the `wordlist-english` package. Copyright 2000-2016 Kevin Atkinson; permission to use, copy, modify, distribute and sell these word lists is granted without fee, provided the copyright notice appears in all copies.
