export type Player = 'X' | 'O';

export type CellValue = Player | null;

export type BoardState = CellValue[];

export type GameMode = 'ai' | 'pvp';

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export type GameStatus = 'idle' | 'playing' | 'won' | 'draw';

export interface WinResult {
  winner: Player | 'draw' | null;
  line: [number, number, number] | null;
  direction?: 'row' | 'col' | 'diag-main' | 'diag-anti';
}

export interface ScoreState {
  x: number;
  o: number;
  draws: number;
}

export interface GameSettings {
  mode: GameMode;
  difficulty: AIDifficulty;
  soundEnabled: boolean;
  userPlayer: Player; // which player the human is when playing against AI
}
