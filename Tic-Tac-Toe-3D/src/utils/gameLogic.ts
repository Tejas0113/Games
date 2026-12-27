import { BoardState, CellValue, Player, WinResult, AIDifficulty } from '../types';

export const WINNING_COMBINATIONS: Array<{
  line: [number, number, number];
  direction: 'row' | 'col' | 'diag-main' | 'diag-anti';
}> = [
  { line: [0, 1, 2], direction: 'row' },
  { line: [3, 4, 5], direction: 'row' },
  { line: [6, 7, 8], direction: 'row' },
  { line: [0, 3, 6], direction: 'col' },
  { line: [1, 4, 7], direction: 'col' },
  { line: [2, 5, 8], direction: 'col' },
  { line: [0, 4, 8], direction: 'diag-main' },
  { line: [2, 4, 6], direction: 'diag-anti' },
];

/**
 * Checks current board state for a win or draw
 */
export function checkWin(board: BoardState): WinResult {
  for (const combo of WINNING_COMBINATIONS) {
    const [a, b, c] = combo.line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        winner: board[a],
        line: combo.line,
        direction: combo.direction,
      };
    }
  }

  const isFull = board.every((cell) => cell !== null);
  if (isFull) {
    return { winner: 'draw', line: null };
  }

  return { winner: null, line: null };
}

/**
 * Get available legal move indices (0-8)
 */
export function getAvailableMoves(board: BoardState): number[] {
  const moves: number[] = [];
  board.forEach((cell, idx) => {
    if (cell === null) moves.push(idx);
  });
  return moves;
}

/**
 * Minimax algorithm for unbeatable AI play
 */
function minimax(
  board: BoardState,
  depth: number,
  isMaximizing: boolean,
  aiPlayer: Player,
  humanPlayer: Player
): { score: number; bestMove?: number } {
  const result = checkWin(board);

  if (result.winner === aiPlayer) {
    return { score: 10 - depth };
  }
  if (result.winner === humanPlayer) {
    return { score: depth - 10 };
  }
  if (result.winner === 'draw') {
    return { score: 0 };
  }

  const availableMoves = getAvailableMoves(board);

  if (isMaximizing) {
    let maxEval = -Infinity;
    let bestMove = availableMoves[0];

    for (const move of availableMoves) {
      const nextBoard = [...board];
      nextBoard[move] = aiPlayer;
      const evaluation = minimax(nextBoard, depth + 1, false, aiPlayer, humanPlayer).score;
      if (evaluation > maxEval) {
        maxEval = evaluation;
        bestMove = move;
      }
    }
    return { score: maxEval, bestMove };
  } else {
    let minEval = Infinity;
    let bestMove = availableMoves[0];

    for (const move of availableMoves) {
      const nextBoard = [...board];
      nextBoard[move] = humanPlayer;
      const evaluation = minimax(nextBoard, depth + 1, true, aiPlayer, humanPlayer).score;
      if (evaluation < minEval) {
        minEval = evaluation;
        bestMove = move;
      }
    }
    return { score: minEval, bestMove };
  }
}

/**
 * Heuristic move: check for immediate win or immediate block
 */
function findTacticalMove(board: BoardState, targetPlayer: Player): number | null {
  for (const combo of WINNING_COMBINATIONS) {
    const [a, b, c] = combo.line;
    const values = [board[a], board[b], board[c]];
    const countTarget = values.filter((v) => v === targetPlayer).length;
    const countEmpty = values.filter((v) => v === null).length;

    if (countTarget === 2 && countEmpty === 1) {
      if (board[a] === null) return a;
      if (board[b] === null) return b;
      if (board[c] === null) return c;
    }
  }
  return null;
}

/**
 * Compute the AI move based on selected difficulty level
 */
export function getAIMove(
  board: BoardState,
  difficulty: AIDifficulty,
  aiPlayer: Player = 'O'
): number {
  const humanPlayer: Player = aiPlayer === 'X' ? 'O' : 'X';
  const availableMoves = getAvailableMoves(board);

  if (availableMoves.length === 0) return -1;

  // HARD MODE: Unbeatable Minimax
  if (difficulty === 'hard') {
    // If center is free on first move, pick it or corner for variety and fast response
    if (board.every((c) => c === null)) {
      const preferred = [4, 0, 2, 6, 8];
      return preferred[Math.floor(Math.random() * preferred.length)];
    }
    const result = minimax(board, 0, true, aiPlayer, humanPlayer);
    return result.bestMove !== undefined ? result.bestMove : availableMoves[0];
  }

  // MEDIUM MODE: 65% Minimax, 35% Tactical Heuristic/Random
  if (difficulty === 'medium') {
    const roll = Math.random();
    if (roll < 0.65) {
      const result = minimax(board, 0, true, aiPlayer, humanPlayer);
      return result.bestMove !== undefined ? result.bestMove : availableMoves[0];
    } else {
      // 1. Can AI win immediately?
      const winMove = findTacticalMove(board, aiPlayer);
      if (winMove !== null) return winMove;

      // 2. Can human win immediately? Block it!
      const blockMove = findTacticalMove(board, humanPlayer);
      if (blockMove !== null) return blockMove;

      // 3. Take center if open
      if (board[4] === null) return 4;

      // 4. Random available move
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
  }

  // EASY MODE: 80% Random, 20% Tactical Win/Block
  if (difficulty === 'easy') {
    const roll = Math.random();
    if (roll < 0.25) {
      const winMove = findTacticalMove(board, aiPlayer);
      if (winMove !== null) return winMove;
      const blockMove = findTacticalMove(board, humanPlayer);
      if (blockMove !== null) return blockMove;
    }
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  return availableMoves[0];
}

/**
 * 3D Grid spacing coordinates
 * Returns [x, y, z] for a cell index (0-8) on the 3D plane
 */
export const CELL_SIZE = 1.35;
export const CELL_GAP = 0.16;
export const CELL_OFFSET = CELL_SIZE + CELL_GAP; // ~1.51 distance between cell centers

export function getCellPosition(index: number): [number, number, number] {
  const col = index % 3; // 0, 1, 2
  const row = Math.floor(index / 3); // 0, 1, 2

  const x = (col - 1) * CELL_OFFSET;
  const z = (row - 1) * CELL_OFFSET;
  const y = 0.05; // slightly above base board surface

  return [x, y, z];
}
