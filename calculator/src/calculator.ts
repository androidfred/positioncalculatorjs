// Pure calculator core: a reducer over an immutable state.
// No DOM, no side effects — fully unit-testable and shared by the UI.

export type Operator = "+" | "-" | "*" | "/";

export interface CalcState {
  /** The string currently shown on screen (also the working operand). */
  display: string;
  /** The stored left-hand operand, or null when none is pending. */
  accumulator: number | null;
  /** The pending operation, or null when none is pending. */
  operator: Operator | null;
  /** When true, the next digit/decimal starts a fresh operand. */
  overwrite: boolean;
}

export type Action =
  | { type: "digit"; value: string }
  | { type: "decimal" }
  | { type: "operator"; value: Operator }
  | { type: "equals" }
  | { type: "clear" }
  | { type: "negate" }
  | { type: "percent" }
  | { type: "backspace" };

export const initialState: CalcState = {
  display: "0",
  accumulator: null,
  operator: null,
  overwrite: true,
};

const MAX_DIGITS = 15;
const ERROR = "Error";

function apply(op: Operator, a: number, b: number): number {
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

/** Format a number for the display, trimming binary-float noise and -0. */
function format(n: number): string {
  if (!isFinite(n)) return ERROR;
  if (n === 0) return "0";
  return String(parseFloat(n.toPrecision(12)));
}

function inputDigit(state: CalcState, d: string): CalcState {
  if (state.display === ERROR || state.overwrite) {
    return { ...state, display: d, overwrite: false };
  }
  if (state.display === "0") {
    return { ...state, display: d, overwrite: false };
  }
  const digits = state.display.replace(/[-.]/g, "").length;
  if (digits >= MAX_DIGITS) return state;
  return { ...state, display: state.display + d, overwrite: false };
}

function inputDecimal(state: CalcState): CalcState {
  if (state.display === ERROR || state.overwrite) {
    return { ...state, display: "0.", overwrite: false };
  }
  if (state.display.includes(".")) return state;
  return { ...state, display: state.display + ".", overwrite: false };
}

function chooseOperator(state: CalcState, op: Operator): CalcState {
  if (state.display === ERROR) return state;
  const current = parseFloat(state.display);
  if (state.accumulator === null) {
    return { display: state.display, accumulator: current, operator: op, overwrite: true };
  }
  if (state.operator !== null && !state.overwrite) {
    const result = apply(state.operator, state.accumulator, current);
    return { display: format(result), accumulator: result, operator: op, overwrite: true };
  }
  // Operator pressed again before a new operand: just swap the pending op.
  return { ...state, operator: op, overwrite: true };
}

function equals(state: CalcState): CalcState {
  if (state.operator === null || state.accumulator === null || state.display === ERROR) {
    return state;
  }
  const current = parseFloat(state.display);
  const result = apply(state.operator, state.accumulator, current);
  return { display: format(result), accumulator: null, operator: null, overwrite: true };
}

function negate(state: CalcState): CalcState {
  if (state.display === ERROR || state.display === "0") return state;
  const display = state.display.startsWith("-")
    ? state.display.slice(1)
    : "-" + state.display;
  return { ...state, display };
}

function percent(state: CalcState): CalcState {
  if (state.display === ERROR) return state;
  return { ...state, display: format(parseFloat(state.display) / 100), overwrite: true };
}

function backspace(state: CalcState): CalcState {
  if (state.display === ERROR || state.overwrite) return state;
  const trimmed = state.display.length > 1 ? state.display.slice(0, -1) : "0";
  const display = trimmed === "-" ? "0" : trimmed;
  return { ...state, display, overwrite: display === "0" };
}

/** The single pure transition function driving the calculator. */
export function reduce(state: CalcState, action: Action): CalcState {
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

/** Map a keyboard key or button key to a calculator action (null if unbound). */
export function actionForKey(key: string): Action | null {
  if (/^[0-9]$/.test(key)) return { type: "digit", value: key };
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
