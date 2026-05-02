// Calculator state
let currentInput = "0";
let expression = "";
let operator = null;
let previousInput = null;
let justEvaluated = false;

// DOM references
const currentDisplay = document.getElementById("current");
const expressionDisplay = document.getElementById("expression");

// Update the display
function updateDisplay() {
  currentDisplay.textContent = currentInput;
  expressionDisplay.textContent = expression;
}

// Append a digit or decimal point
function appendDigit(digit) {
  if (justEvaluated) {
    currentInput = digit;
    expression = "";
    justEvaluated = false;
  } else if (currentInput === "0" && digit !== ".") {
    currentInput = digit;
  } else if (digit === "." && currentInput.includes(".")) {
    return; // ignore duplicate decimal
  } else {
    currentInput += digit;
  }
  updateDisplay();
}

// Handle operator (+, -, *, /)
function handleOperator(op) {
  if (currentInput === "Error") return; // don't chain from an error state
  justEvaluated = false;
  if (previousInput !== null && operator) {
    // chain operations
    const result = compute(parseFloat(previousInput), parseFloat(currentInput), operator);
    if (result === "Error") {
      currentInput = "Error";
      expression = "";
      previousInput = null;
      operator = null;
      updateDisplay();
      return;
    }
    previousInput = String(result);
    currentInput = String(result);
  } else {
    previousInput = currentInput;
  }
  operator = op;
  expression = previousInput + " " + operatorSymbol(op);
  currentInput = "0";
  updateDisplay();
}

// Perform equals
function handleEquals() {
  if (operator === null || previousInput === null) return;
  const a = parseFloat(previousInput);
  const b = parseFloat(currentInput);
  expression = previousInput + " " + operatorSymbol(operator) + " " + currentInput + " =";
  const result = compute(a, b, operator);
  currentInput = String(result);
  previousInput = null;
  operator = null;
  justEvaluated = result !== "Error";
  updateDisplay();
}

// Core arithmetic
function compute(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b !== 0 ? a / b : "Error";
    default: return b;
  }
}

// Return display symbol for operator
function operatorSymbol(op) {
  const map = { "+": "+", "-": "−", "*": "×", "/": "÷" };
  return map[op] || op;
}

// Toggle positive/negative
function toggleSign() {
  if (currentInput === "0" || currentInput === "Error") return;
  currentInput = currentInput.startsWith("-") ? currentInput.slice(1) : "-" + currentInput;
  updateDisplay();
}

// Percent
function handlePercent() {
  const val = parseFloat(currentInput);
  if (isNaN(val)) return;
  currentInput = String(val / 100);
  updateDisplay();
}

// Backspace
function handleBackspace() {
  if (justEvaluated || currentInput === "Error") {
    currentInput = "0";
    justEvaluated = false;
  } else if (currentInput.length > 1) {
    currentInput = currentInput.slice(0, -1);
  } else {
    currentInput = "0";
  }
  updateDisplay();
}

// Clear entry (CE) – clear only current input
function clearEntry() {
  currentInput = "0";
  justEvaluated = false;
  updateDisplay();
}

// All clear (AC) – reset everything
function clearAll() {
  currentInput = "0";
  expression = "";
  operator = null;
  previousInput = null;
  justEvaluated = false;
  updateDisplay();
}

// Keyboard support
document.addEventListener("keydown", function (e) {
  if (e.key >= "0" && e.key <= "9") {
    appendDigit(e.key);
  } else if (e.key === ".") {
    appendDigit(".");
  } else if (e.key === "+") {
    handleOperator("+");
  } else if (e.key === "-") {
    handleOperator("-");
  } else if (e.key === "*") {
    handleOperator("*");
  } else if (e.key === "/") {
    e.preventDefault();
    handleOperator("/");
  } else if (e.key === "Enter" || e.key === "=") {
    handleEquals();
  } else if (e.key === "Backspace") {
    handleBackspace();
  } else if (e.key === "Escape") {
    clearAll();
  } else if (e.key === "%") {
    handlePercent();
  }
});

// Initialize display on load
updateDisplay();
