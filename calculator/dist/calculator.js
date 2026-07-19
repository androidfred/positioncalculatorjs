// Compiled from ../src/calculator.ts (tsc, ES module). Edit the .ts and run `npm run build`.
export const initialState = {
    display: "0",
    accumulator: null,
    operator: null,
    overwrite: true,
};
const MAX_DIGITS = 15;
const ERROR = "Error";
function apply(op, a, b) {
    switch (op) {
        case "+":
            return a + b;
        case "-":
            return a - b;
        case "*":
            return a * b;
        case "/":
            return b === 0 ? NaN : a / b;
    }
}
function format(n) {
    if (!isFinite(n))
        return ERROR;
    if (n === 0)
        return "0";
    return String(parseFloat(n.toPrecision(12)));
}
function inputDigit(state, d) {
    if (state.display === ERROR || state.overwrite) {
        return { ...state, display: d, overwrite: false };
    }
    if (state.display === "0") {
        return { ...state, display: d, overwrite: false };
    }
    const digits = state.display.replace(/[-.]/g, "").length;
    if (digits >= MAX_DIGITS)
        return state;
    return { ...state, display: state.display + d, overwrite: false };
}
function inputDecimal(state) {
    if (state.display === ERROR || state.overwrite) {
        return { ...state, display: "0.", overwrite: false };
    }
    if (state.display.includes("."))
        return state;
    return { ...state, display: state.display + ".", overwrite: false };
}
function chooseOperator(state, op) {
    if (state.display === ERROR)
        return state;
    const current = parseFloat(state.display);
    if (state.accumulator === null) {
        return { display: state.display, accumulator: current, operator: op, overwrite: true };
    }
    if (state.operator !== null && !state.overwrite) {
        const result = apply(state.operator, state.accumulator, current);
        return { display: format(result), accumulator: result, operator: op, overwrite: true };
    }
    return { ...state, operator: op, overwrite: true };
}
function equals(state) {
    if (state.operator === null || state.accumulator === null || state.display === ERROR) {
        return state;
    }
    const current = parseFloat(state.display);
    const result = apply(state.operator, state.accumulator, current);
    return { display: format(result), accumulator: null, operator: null, overwrite: true };
}
function negate(state) {
    if (state.display === ERROR || state.display === "0")
        return state;
    const display = state.display.startsWith("-")
        ? state.display.slice(1)
        : "-" + state.display;
    return { ...state, display };
}
function percent(state) {
    if (state.display === ERROR)
        return state;
    return { ...state, display: format(parseFloat(state.display) / 100), overwrite: true };
}
function backspace(state) {
    if (state.display === ERROR || state.overwrite)
        return state;
    const trimmed = state.display.length > 1 ? state.display.slice(0, -1) : "0";
    const display = trimmed === "-" ? "0" : trimmed;
    return { ...state, display, overwrite: display === "0" };
}
export function reduce(state, action) {
    switch (action.type) {
        case "digit":
            return inputDigit(state, action.value);
        case "decimal":
            return inputDecimal(state);
        case "operator":
            return chooseOperator(state, action.value);
        case "equals":
            return equals(state);
        case "clear":
            return initialState;
        case "negate":
            return negate(state);
        case "percent":
            return percent(state);
        case "backspace":
            return backspace(state);
    }
}
export function actionForKey(key) {
    if (/^[0-9]$/.test(key))
        return { type: "digit", value: key };
    switch (key) {
        case ".":
            return { type: "decimal" };
        case "+":
        case "-":
        case "*":
        case "/":
            return { type: "operator", value: key };
        case "Enter":
        case "=":
            return { type: "equals" };
        case "Escape":
        case "c":
        case "C":
            return { type: "clear" };
        case "Backspace":
            return { type: "backspace" };
        case "%":
            return { type: "percent" };
        case "n":
        case "N":
            return { type: "negate" };
        default:
            return null;
    }
}
