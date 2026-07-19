// DOM wiring — the impure edge. All logic lives in calculator.ts.
import { CalcState, Action, initialState, reduce, actionForKey } from "./calculator.js";

let state: CalcState = initialState;

const displayEl = document.getElementById("display");
if (displayEl === null) throw new Error("#display element not found");

function render(): void {
  (displayEl as HTMLElement).textContent = state.display;
}

function dispatch(action: Action): void {
  state = reduce(state, action);
  render();
}

// Buttons carry data-key matching the keyboard key they emulate,
// so clicks and keystrokes share one action mapping.
document.querySelectorAll<HTMLButtonElement>("button[data-key]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = actionForKey(btn.dataset.key ?? "");
    if (action !== null) dispatch(action);
  });
});

window.addEventListener("keydown", (event) => {
  const action = actionForKey(event.key);
  if (action !== null) {
    event.preventDefault();
    dispatch(action);
  }
});

render();
