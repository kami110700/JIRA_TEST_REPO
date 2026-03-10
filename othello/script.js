// =====================
//  オセロ (Othello/Reversi)
// =====================

const EMPTY = 0;
const BLACK = 1;
const WHITE = 2;
const SIZE  = 8;

// ミニマックス評価用の位置重みテーブル
const WEIGHT_TABLE = [
  [120, -20,  20,  5,  5,  20, -20, 120],
  [-20, -40,  -5, -5, -5,  -5, -40, -20],
  [ 20,  -5,  15,  3,  3,  15,  -5,  20],
  [  5,  -5,   3,  3,  3,   3,  -5,   5],
  [  5,  -5,   3,  3,  3,   3,  -5,   5],
  [ 20,  -5,  15,  3,  3,  15,  -5,  20],
  [-20, -40,  -5, -5, -5,  -5, -40, -20],
  [120, -20,  20,  5,  5,  20, -20, 120],
];

const DIRECTIONS = [
  [-1,-1],[-1, 0],[-1, 1],
  [ 0,-1],         [ 0, 1],
  [ 1,-1],[ 1, 0],[ 1, 1],
];

// =====================
//  State
// =====================
let board = [];
let currentPlayer = BLACK;
let gameOver = false;
let cpuThinking = false;
let mode = 'pvc';       // 'pvp' | 'pvc' | 'cvp'
let difficulty = 'normal'; // 'easy' | 'normal' | 'hard'

// =====================
//  Board Logic
// =====================
function initBoard() {
  board = Array.from({ length: SIZE }, () => new Array(SIZE).fill(EMPTY));
  board[3][3] = WHITE;
  board[3][4] = BLACK;
  board[4][3] = BLACK;
  board[4][4] = WHITE;
}

function opponent(player) {
  return player === BLACK ? WHITE : BLACK;
}

function inBounds(r, c) {
  return r >= 0 && r < SIZE && c >= 0 && c < SIZE;
}

function getFlips(b, r, c, player) {
  if (b[r][c] !== EMPTY) return [];
  const flips = [];
  for (const [dr, dc] of DIRECTIONS) {
    const line = [];
    let nr = r + dr, nc = c + dc;
    while (inBounds(nr, nc) && b[nr][nc] === opponent(player)) {
      line.push([nr, nc]);
      nr += dr;
      nc += dc;
    }
    if (line.length > 0 && inBounds(nr, nc) && b[nr][nc] === player) {
      flips.push(...line);
    }
  }
  return flips;
}

function getValidMoves(b, player) {
  const moves = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (getFlips(b, r, c, player).length > 0) {
        moves.push([r, c]);
      }
    }
  }
  return moves;
}

function applyMove(b, r, c, player) {
  const newBoard = b.map(row => [...row]);
  const flips = getFlips(newBoard, r, c, player);
  newBoard[r][c] = player;
  for (const [fr, fc] of flips) {
    newBoard[fr][fc] = player;
  }
  return { newBoard, flips };
}

function countPieces(b) {
  let black = 0, white = 0;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (b[r][c] === BLACK) black++;
      else if (b[r][c] === WHITE) white++;
    }
  }
  return { black, white };
}

// =====================
//  AI (minimax + alpha-beta)
// =====================
function evaluate(b, player) {
  let score = 0;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (b[r][c] === player)          score += WEIGHT_TABLE[r][c];
      else if (b[r][c] === opponent(player)) score -= WEIGHT_TABLE[r][c];
    }
  }
  // 合法手数の差も評価
  const myMoves  = getValidMoves(b, player).length;
  const oppMoves = getValidMoves(b, opponent(player)).length;
  score += (myMoves - oppMoves) * 10;
  return score;
}

function minimax(b, depth, alpha, beta, maximizing, player, aiPlayer) {
  const validMoves = getValidMoves(b, player);

  if (depth === 0 || (validMoves.length === 0 && getValidMoves(b, opponent(player)).length === 0)) {
    return evaluate(b, aiPlayer);
  }

  if (validMoves.length === 0) {
    return minimax(b, depth - 1, alpha, beta, !maximizing, opponent(player), aiPlayer);
  }

  if (maximizing) {
    let maxEval = -Infinity;
    for (const [r, c] of validMoves) {
      const { newBoard } = applyMove(b, r, c, player);
      const evalScore = minimax(newBoard, depth - 1, alpha, beta, false, opponent(player), aiPlayer);
      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const [r, c] of validMoves) {
      const { newBoard } = applyMove(b, r, c, player);
      const evalScore = minimax(newBoard, depth - 1, alpha, beta, true, opponent(player), aiPlayer);
      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

function getDepth() {
  switch (difficulty) {
    case 'easy':   return 1;
    case 'normal': return 4;
    case 'hard':   return 6;
    default:       return 4;
  }
}

function chooseCpuMove(b, cpuPlayer) {
  const moves = getValidMoves(b, cpuPlayer);
  if (moves.length === 0) return null;

  if (difficulty === 'easy') {
    // ランダム選択
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const depth = getDepth();
  let bestScore = -Infinity;
  let bestMove = moves[0];

  for (const [r, c] of moves) {
    const { newBoard } = applyMove(b, r, c, cpuPlayer);
    const score = minimax(newBoard, depth - 1, -Infinity, Infinity, false, opponent(cpuPlayer), cpuPlayer);
    if (score > bestScore) {
      bestScore = score;
      bestMove = [r, c];
    }
  }
  return bestMove;
}

// =====================
//  UI Rendering
// =====================
function renderBoard() {
  const boardEl = document.getElementById('board');
  boardEl.innerHTML = '';

  const validMoves = gameOver ? [] : getValidMoves(board, currentPlayer);
  const validSet = new Set(validMoves.map(([r, c]) => `${r},${c}`));

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.r = r;
      cell.dataset.c = c;

      if (board[r][c] !== EMPTY) {
        const disc = document.createElement('div');
        disc.className = `disc ${board[r][c] === BLACK ? 'black' : 'white'}`;
        cell.appendChild(disc);
      } else if (validSet.has(`${r},${c}`) && isHumanTurn()) {
        cell.classList.add('valid-move');
      }

      cell.addEventListener('click', onCellClick);
      boardEl.appendChild(cell);
    }
  }
}

function renderScore() {
  const { black, white } = countPieces(board);
  document.getElementById('black-score').textContent = black;
  document.getElementById('white-score').textContent = white;

  document.getElementById('black-score-box').classList.toggle('active', currentPlayer === BLACK && !gameOver);
  document.getElementById('white-score-box').classList.toggle('active', currentPlayer === WHITE && !gameOver);
}

function renderStatus(msg) {
  document.getElementById('status-message').textContent = msg;
}

function isHumanTurn() {
  if (gameOver || cpuThinking) return false;
  if (mode === 'pvp') return true;
  if (mode === 'pvc') return currentPlayer === BLACK;
  if (mode === 'cvp') return currentPlayer === WHITE;
  return false;
}

function playerLabel(player) {
  return player === BLACK ? '黒' : '白';
}

function isCpuPlayer(player) {
  if (mode === 'pvc' && player === WHITE) return true;
  if (mode === 'cvp' && player === BLACK) return true;
  return false;
}

function updateStatusMessage() {
  if (gameOver) return;
  const label = playerLabel(currentPlayer);
  if (isCpuPlayer(currentPlayer)) {
    renderStatus(`CPU (${label}) が考え中...`);
  } else {
    renderStatus(`あなたの番 (${label})`);
  }
}

// =====================
//  Game Flow
// =====================
function flipAnimation(cells) {
  cells.forEach(([r, c]) => {
    const cell = document.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
    if (cell) {
      const disc = cell.querySelector('.disc');
      if (disc) {
        disc.classList.add('flip');
        disc.addEventListener('animationend', () => {
          disc.classList.remove('flip');
        }, { once: true });
      }
    }
  });
}

async function placeDisc(r, c, player) {
  const flips = getFlips(board, r, c, player);
  if (flips.length === 0) return false;

  const result = applyMove(board, r, c, player);
  board = result.newBoard;
  renderBoard();
  renderScore();

  // フリップアニメーション
  flipAnimation(result.flips);

  return true;
}

async function nextTurn() {
  currentPlayer = opponent(currentPlayer);

  const validMoves = getValidMoves(board, currentPlayer);
  if (validMoves.length === 0) {
    // パス
    const oppMoves = getValidMoves(board, opponent(currentPlayer));
    if (oppMoves.length === 0) {
      endGame();
      return;
    }
    // パス通知
    const label = playerLabel(currentPlayer);
    renderStatus(`${label} はパスです`);
    await sleep(1000);
    currentPlayer = opponent(currentPlayer);
  }

  updateStatusMessage();
  renderBoard();
  renderScore();

  if (!gameOver && isCpuPlayer(currentPlayer)) {
    await doCpuMove();
  }
}

async function doCpuMove() {
  cpuThinking = true;
  await sleep(500); // 考え中の演出

  const move = chooseCpuMove(board, currentPlayer);
  if (move) {
    const [r, c] = move;
    await placeDisc(r, c, currentPlayer);
    await sleep(200);
    await nextTurn();
  }
  cpuThinking = false;
}

function endGame() {
  gameOver = true;
  const { black, white } = countPieces(board);
  renderScore();
  renderBoard();

  let title, body;
  if (black > white) {
    title = '黒の勝ち!';
    body  = `黒 ${black} - 白 ${white}`;
  } else if (white > black) {
    title = '白の勝ち!';
    body  = `黒 ${black} - 白 ${white}`;
  } else {
    title = '引き分け!';
    body  = `黒 ${black} - 白 ${white}`;
  }

  renderStatus('ゲーム終了');
  showModal(title, body);
}

function showModal(title, body) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').textContent = body;
  document.getElementById('modal').classList.remove('hidden');
}

function hideModal() {
  document.getElementById('modal').classList.add('hidden');
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// =====================
//  Event Handlers
// =====================
async function onCellClick(e) {
  if (!isHumanTurn()) return;

  const cell = e.currentTarget;
  const r = parseInt(cell.dataset.r);
  const c = parseInt(cell.dataset.c);

  const placed = await placeDisc(r, c, currentPlayer);
  if (!placed) return;

  await nextTurn();
}

function startGame() {
  mode       = document.getElementById('mode-select').value;
  difficulty = document.getElementById('difficulty-select').value;

  initBoard();
  currentPlayer = BLACK;
  gameOver      = false;
  cpuThinking   = false;

  hideModal();
  updateStatusMessage();
  renderBoard();
  renderScore();

  // CPUが先手の場合
  if (isCpuPlayer(currentPlayer)) {
    doCpuMove();
  }
}

// =====================
//  Init
// =====================
document.getElementById('restart-btn').addEventListener('click', startGame);
document.getElementById('modal-btn').addEventListener('click', startGame);
document.getElementById('mode-select').addEventListener('change', startGame);
document.getElementById('difficulty-select').addEventListener('change', startGame);

startGame();
