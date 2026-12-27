export type MazeSizeKey = 'small' | 'medium' | 'large';

export interface MazeSizeConfig {
  key: MazeSizeKey;
  label: string;
  gridSize: number; // Odd number of cells, e.g. 13, 21, 31
  description: string;
  estTime: string;
  cellSize: number; // 3D units per cell
}

export const MAZE_CONFIGS: Record<MazeSizeKey, MazeSizeConfig> = {
  small: {
    key: 'small',
    label: 'Compact',
    gridSize: 13,
    description: '13x13 Grid · Quick Corridors',
    estTime: '~30s',
    cellSize: 3.0,
  },
  medium: {
    key: 'medium',
    label: 'Standard',
    gridSize: 21,
    description: '21x21 Grid · Deep Labyrinth',
    estTime: '~1-2m',
    cellSize: 3.0,
  },
  large: {
    key: 'large',
    label: 'Complex',
    gridSize: 31,
    description: '31x31 Grid · Master Maze',
    estTime: '~3-5m',
    cellSize: 3.0,
  },
};

export type GameState = 'start' | 'playing' | 'paused' | 'completed';

export type CameraViewMode = 'isometric' | 'topdown' | 'firstperson';

export interface GridCoord {
  x: number;
  z: number;
}

export interface MazeData {
  width: number;
  height: number;
  grid: number[][]; // 1 = wall, 0 = path
  start: GridCoord;
  exit: GridCoord;
  shortestPathLength: number;
  solutionPath: GridCoord[];
}

export interface GameStats {
  timeSeconds: number;
  moveCount: number;
  wallCollisions: number;
  mazeSize: MazeSizeKey;
  rating: number; // 1-3 stars
  isPersonalBest: boolean;
}

export interface BestScores {
  small?: number;
  medium?: number;
  large?: number;
}
