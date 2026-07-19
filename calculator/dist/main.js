// Compiled from ../src/main.ts (tsc, ES module). Edit the .ts and run `npm run build`.
import { initialState, reduce, actionForKey } from "./calculator.js";
let state = initialState;
const displayEl = document.getElementById("display");
if (displayEl === null)
    throw new Error("#display element not found");
function render() {
    displayEl.textContent = state.display;
}
function dispatch(action) {
    state = reduce(state, action);
    render();
}
document.querySelectorAll("button[data-key]").forEach((btn) => {
    btn.addEventListener("click", () => {
        const action = actionForKey(btn.dataset.key ?? "");
        if (action !== null)
            dispatch(action);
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
