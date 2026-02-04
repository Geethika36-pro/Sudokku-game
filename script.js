const boardElement = document.getElementById("board");
const messageElement = document.getElementById("message");
const timeElement = document.getElementById("time");
const numpadElement = document.getElementById("numpad");
const eraseBtn = document.getElementById("erase");

let seconds = 0;
let timerInterval;
let selectedCell = null;

// puzzles (0 = empty)
const puzzles = [
  [
    [5,3,0,0,7,0,0,0,0],
    [6,0,0,1,9,5,0,0,0],
    [0,9,8,0,0,0,0,6,0],

    [8,0,0,0,6,0,0,0,3],
    [4,0,0,8,0,3,0,0,1],
    [7,0,0,0,2,0,0,0,6],

    [0,6,0,0,0,0,2,8,0],
    [0,0,0,4,1,9,0,0,5],
    [0,0,0,0,8,0,0,7,9]
  ],
  [
    [0,2,0,6,0,8,0,0,0],
    [5,8,0,0,0,9,7,0,0],
    [0,0,0,0,4,0,0,0,0],

    [3,7,0,0,0,0,5,0,0],
    [6,0,0,0,0,0,0,0,4],
    [0,0,8,0,0,0,0,1,3],

    [0,0,0,0,2,0,0,0,0],
    [0,0,9,8,0,0,0,3,6],
    [0,0,0,3,0,6,0,9,0]
  ]
];

let puzzle = [];
let fixed = [];

// Timer
function startTimer() {
  clearInterval(timerInterval);
  seconds = 0;

  timerInterval = setInterval(() => {
    seconds++;
    const min = String(Math.floor(seconds / 60)).padStart(2, "0");
    const sec = String(seconds % 60).padStart(2, "0");
    timeElement.innerText = `${min}:${sec}`;
  }, 1000);
}

// Create number pad
function createNumpad() {
  numpadElement.innerHTML = "";
  for (let i = 1; i <= 9; i++) {
    const btn = document.createElement("button");
    btn.innerText = i;
    btn.addEventListener("click", () => fillNumber(i));
    numpadElement.appendChild(btn);
  }
}

function loadPuzzle() {
  messageElement.innerText = "";
  messageElement.className = "message";

  boardElement.innerHTML = "";
  selectedCell = null;

  puzzle = JSON.parse(JSON.stringify(puzzles[Math.floor(Math.random() * puzzles.length)]));
  fixed = Array.from({ length: 9 }, () => Array(9).fill(false));

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement("input");
      cell.type = "text";
      cell.maxLength = 1;
      cell.classList.add("cell");
      cell.dataset.row = r;
      cell.dataset.col = c;

      if (c % 3 === 0) cell.style.borderLeft = "2px solid #111827";
      if (r % 3 === 0) cell.style.borderTop = "2px solid #111827";

      if (puzzle[r][c] !== 0) {
        cell.value = puzzle[r][c];
        cell.disabled = true;
        cell.classList.add("prefilled");
        fixed[r][c] = true;
      }

      cell.addEventListener("click", () => selectCell(cell));

      cell.addEventListener("input", () => {
        cell.value = cell.value.replace(/[^1-9]/g, "");
        validateBoard();
      });

      boardElement.appendChild(cell);
    }
  }

  startTimer();
  validateBoard();
}

function selectCell(cell) {
  document.querySelectorAll(".cell").forEach(c => {
    c.classList.remove("selected", "active");
  });

  selectedCell = cell;
  cell.classList.add("selected");

  const row = parseInt(cell.dataset.row);
  const col = parseInt(cell.dataset.col);

  document.querySelectorAll(".cell").forEach(c => {
    const r = parseInt(c.dataset.row);
    const cc = parseInt(c.dataset.col);

    if (r === row || cc === col) c.classList.add("active");
    if (Math.floor(r / 3) === Math.floor(row / 3) &&
        Math.floor(cc / 3) === Math.floor(col / 3))
      c.classList.add("active");
  });
}

function fillNumber(num) {
  if (!selectedCell || selectedCell.disabled) return;
  selectedCell.value = num;
  validateBoard();
}

eraseBtn.addEventListener("click", () => {
  if (!selectedCell || selectedCell.disabled) return;
  selectedCell.value = "";
  validateBoard();
});

function getBoardValues() {
  const values = Array.from({ length: 9 }, () => Array(9).fill(0));
  document.querySelectorAll(".cell").forEach(cell => {
    const r = parseInt(cell.dataset.row);
    const c = parseInt(cell.dataset.col);
    values[r][c] = cell.value ? parseInt(cell.value) : 0;
  });
  return values;
}

function isValid(board, row, col, num) {
  for (let c = 0; c < 9; c++) {
    if (c !== col && board[row][c] === num) return false;
  }
  for (let r = 0; r < 9; r++) {
    if (r !== row && board[r][col] === num) return false;
  }

  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if ((r !== row || c !== col) && board[r][c] === num) return false;
    }
  }
  return true;
}

function validateBoard() {
  const values = getBoardValues();
  document.querySelectorAll(".cell").forEach(cell => cell.classList.remove("error"));

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (values[r][c] === 0) continue;

      if (!isValid(values, r, c, values[r][c])) {
        document.querySelectorAll(".cell").forEach(cell => {
          const rr = parseInt(cell.dataset.row);
          const cc = parseInt(cell.dataset.col);
          if (values[rr][cc] === values[r][c]) {
            if (rr === r || cc === c ||
              (Math.floor(rr/3) === Math.floor(r/3) && Math.floor(cc/3) === Math.floor(c/3))) {
              cell.classList.add("error");
            }
          }
        });
      }
    }
  }
}

function checkSolution() {
  const values = getBoardValues();

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (values[r][c] === 0) {
        messageElement.innerText = "⚠ Fill all cells before checking!";
        messageElement.classList.add("errorMsg");
        return;
      }
      if (!isValid(values, r, c, values[r][c])) {
        messageElement.innerText = "❌ Wrong solution! Fix highlighted cells.";
        messageElement.classList.add("errorMsg");
        validateBoard();
        return;
      }
    }
  }

  clearInterval(timerInterval);
  messageElement.innerText = `✅ Congratulations! Completed in ${timeElement.innerText}`;
  messageElement.classList.add("successMsg");
}

// Reset
function resetGame() {
  messageElement.innerText = "";
  messageElement.className = "message";

  document.querySelectorAll(".cell").forEach(cell => {
    const r = parseInt(cell.dataset.row);
    const c = parseInt(cell.dataset.col);
    if (!fixed[r][c]) cell.value = "";
    cell.classList.remove("error");
  });

  validateBoard();
}

// Buttons
document.getElementById("check").addEventListener("click", checkSolution);
document.getElementById("reset").addEventListener("click", resetGame);
document.getElementById("newGame").addEventListener("click", loadPuzzle);

// Start
createNumpad();
loadPuzzle();
