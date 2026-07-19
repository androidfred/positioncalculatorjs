# Browser Calculator

A browser-only calculator web app — no server, no backend. The logic is written in
TypeScript as pure functions and compiled to plain ES-module JavaScript that the browser
loads directly.

## Use it

Open `index.html` in any modern browser. That's it.

Because it loads JS as ES modules (`<script type="module">`), some browsers block
`file://` module imports. If you see a blank display, serve the folder over a throwaway
static server instead:

```bash
# from this directory
python3 -m http.server 8000   # then open http://localhost:8000
```

## Features

- Four-function arithmetic (`+`, `−`, `×`, `÷`) with chained operations
- Decimals, negate (`±`), percent (`%`), backspace (`⌫`), and clear (`C`)
- Division-by-zero and non-finite results show `Error`
- Float noise trimmed (e.g. `0.1 + 0.2` shows `0.3`)
- Full keyboard input: digits, `.`, `+ - * /`, `Enter`/`=`, `Backspace`,
  `Esc`/`c` (clear), `%`, `n` (negate)

## Develop

Source of truth is in `src/*.ts`; the committed `dist/*.js` is the compiled output so the
app runs with no build step. To rebuild after editing the TypeScript:

```bash
npm install   # one-time, installs the typescript compiler
npm run build # runs tsc -> emits dist/*.js
```

## Layout

```
calculator/
├── index.html        # UI: display + button grid
├── styles.css        # styling
├── src/
│   ├── calculator.ts # pure reducer core (no DOM) — the logic
│   └── main.ts       # DOM wiring + keyboard (the impure edge)
└── dist/             # compiled ES modules the browser loads
    ├── calculator.js
    └── main.js
```
