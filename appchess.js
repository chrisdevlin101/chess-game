<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Buggy Chess Game</title>
  <style>
    :root {
      --light: #f0d9b5;
      --dark: #b58863;
      --selected: #f6f669;
      --legal: #9be28f;
      --panel: #222;
      --text: #f7f7f7;
    }

    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #111;
      color: var(--text);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .app {
      display: grid;
      grid-template-columns: auto 280px;
      gap: 24px;
      align-items: start;
    }

    .board {
      display: grid;
      grid-template-columns: repeat(8, 72px);
      grid-template-rows: repeat(8, 72px);
      border: 6px solid #333;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    }

    .square {
      width: 72px;
      height: 72px;
      display: grid;
      place-items: center;
      font-size: 46px;
      cursor: pointer;
      user-select: none;
      position: relative;
    }

    .light { background: var(--light); }
    .dark { background: var(--dark); }
    .selected { background: var(--selected) !important; }
    .legal::after {
      content: "";
      width: 20px;
      height: 20px;
      border-radius: 999px;
      background: rgba(30, 130, 40, 0.55);
      position: absolute;
    }

    .piece {
      z-index: 1;
      filter: drop-shadow(0 2px 1px rgba(0, 0, 0, 0.35));
    }

    .panel {
      background: var(--panel);
      padding: 18px;
      border-radius: 18px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
    }

    h1 {
      margin: 0 0 8px;
      font-size: 24px;
    }

    .status {
      margin: 12px 0;
      padding: 12px;
      background: #333;
      border-radius: 12px;
      line-height: 1.4;
    }

    button {
      border: 0;
      border-radius: 12px;
      padding: 10px 14px;
      font-weight: 700;
      cursor: pointer;
      margin-top: 8px;
    }

    ul {
      padding-left: 18px;
      color: #ddd;
      line-height: 1.45;
    }

    .hint {
      color: #bbb;
      font-size: 14px;
      line-height: 1.45;
    }
  </style>
</head>
<body>
  <main class="app">
    <section id="board" class="board" aria-label="Chess board"></section>

    <aside class="panel">
      <h1>Buggy Chess</h1>
      <p class="hint">Click a piece, then click a destination square. Green dots show currently accepted moves.</p>
      <div id="status" class="status"></div>
      <button onclick="resetGame()">Reset game</button>

      <h2>Known intentional bugs</h2>
      <ul>
        <li>Pawns can move diagonally even when not capturing.</li>
        <li>Kings are allowed to move into check.</li>
        <li>Rooks can sometimes jump over pieces.</li>
      </ul>
    </aside>
  </main>

  <script>
    const PIECES = {
      wK: "♔", wQ: "♕", wR: "♖", wB: "♗", wN: "♘", wP: "♙",
      bK: "♚", bQ: "♛", bR: "♜", bB: "♝", bN: "♞", bP: "♟"
    };

    let board;
    let turn;
    let selected;
    let legalMoves;

    function resetGame() {
      board = [
        ["bR", "bN", "bB", "bQ", "bK", "bB", "bN", "bR"],
        ["bP", "bP", "bP", "bP", "bP", "bP", "bP", "bP"],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        ["wP", "wP", "wP", "wP", "wP", "wP", "wP", "wP"],
        ["wR", "wN", "wB", "wQ", "wK", "wB", "wN", "wR"]
      ];
      turn = "w";
      selected = null;
      legalMoves = [];
      render();
    }

    function render() {
      const boardEl = document.getElementById("board");
      boardEl.innerHTML = "";

      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          const square = document.createElement("div");
          square.className = `square ${(row + col) % 2 === 0 ? "light" : "dark"}`;
          square.dataset.row = row;
          square.dataset.col = col;

          if (selected && selected.row === row && selected.col === col) {
            square.classList.add("selected");
          }

          if (legalMoves.some(move => move.row === row && move.col === col)) {
            square.classList.add("legal");
          }

          const piece = board[row][col];
          if (piece) {
            const pieceEl = document.createElement("span");
            pieceEl.className = "piece";
            pieceEl.textContent = PIECES[piece];
            square.appendChild(pieceEl);
          }

          square.addEventListener("click", () => handleSquareClick(row, col));
          boardEl.appendChild(square);
        }
      }

      document.getElementById("status").innerHTML = `
        <strong>${turn === "w" ? "White" : "Black"}</strong> to move<br>
        ${selected ? "Selected: " + coordName(selected.row, selected.col) : "No piece selected"}
      `;
    }

    function handleSquareClick(row, col) {
      const piece = board[row][col];

      if (!selected) {
        if (piece && colorOf(piece) === turn) selectPiece(row, col);
        return;
      }

      const isLegal = legalMoves.some(move => move.row === row && move.col === col);

      if (isLe
