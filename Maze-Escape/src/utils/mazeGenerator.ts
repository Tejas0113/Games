import { GridCoord, MazeData } from '../types';

/**
 * Generates a perfect maze using Randomized Depth-First Search (Recursive Backtracker)
 * on a discrete grid where walls are 1s and paths are 0s.
 * 
 * @param size An odd integer dimension (e.g. 13, 21, 31)
 */
export function generateMaze(size: number): MazeData {
  // Ensure size is odd
  const width = size % 2 === 0 ? size + 1 : size;
  const height = width;

  // Initialize grid with all walls (1)
  const grid: number[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => 1)
  );

  // Helper for valid indices
  const isInBounds = (x: number, z: number) => x >= 0 && x < width && z >= 0 && z < height;

  // Start cell is always (1, 1)
  const startX = 1;
  const startZ = 1;
  grid[startZ][startX] = 0;

  // Directions for moving 2 cells in cardinal directions
  const directions = [
    { dx: 0, dz: -2 }, // North
    { dx: 2, dz: 0 },  // East
    { dx: 0, dz: 2 },  // South
    { dx: -2, dz: 0 }, // West
  ];

  // Iterative DFS stack
  const stack: GridCoord[] = [{ x: startX, z: startZ }];

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors: { x: number; z: number; wallX: number; wallZ: number }[] = [];

    // Shuffle directions for randomized paths
    const shuffledDirs = [...directions].sort(() => Math.random() - 0.5);

    for (const dir of shuffledDirs) {
      const nextX = current.x + dir.dx;
      const nextZ = current.z + dir.dz;
      const wallX = current.x + dir.dx / 2;
      const wallZ = current.z + dir.dz / 2;

      if (
        nextX > 0 &&
        nextX < width - 1 &&
        nextZ > 0 &&
        nextZ < height - 1 &&
        grid[nextZ][nextX] === 1
      ) {
        neighbors.push({ x: nextX, z: nextZ, wallX, wallZ });
      }
    }

    if (neighbors.length > 0) {
      // Pick a random unvisited neighbor
      const chosen = neighbors[Math.floor(Math.random() * neighbors.length)];
      grid[chosen.wallZ][chosen.wallX] = 0; // Carve wall
      grid[chosen.z][chosen.x] = 0;         // Carve target cell
      stack.push({ x: chosen.x, z: chosen.z });
    } else {
      stack.pop();
    }
  }

  // Find the farthest reachable path cell using BFS (Breadth-First Search)
  const bfsResult = findFarthestPath(grid, { x: startX, z: startZ }, width, height);

  return {
    width,
    height,
    grid,
    start: { x: startX, z: startZ },
    exit: bfsResult.farthestCoord,
    shortestPathLength: bfsResult.distance,
    solutionPath: bfsResult.path,
  };
}

interface BFSResult {
  farthestCoord: GridCoord;
  distance: number;
  path: GridCoord[];
}

function findFarthestPath(
  grid: number[][],
  start: GridCoord,
  width: number,
  height: number
): BFSResult {
  const queue: GridCoord[] = [start];
  const visited: boolean[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => false)
  );
  const parentMap: Map<string, GridCoord | null> = new Map();
  const distMap: Map<string, number> = new Map();

  const key = (c: GridCoord) => `${c.x},${c.z}`;

  visited[start.z][start.x] = true;
  parentMap.set(key(start), null);
  distMap.set(key(start), 0);

  let farthestCoord: GridCoord = start;
  let maxDist = 0;

  const cardinalDirs = [
    { dx: 0, dz: -1 },
    { dx: 1, dz: 0 },
    { dx: 0, dz: 1 },
    { dx: -1, dz: 0 },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentDist = distMap.get(key(current)) || 0;

    if (currentDist > maxDist) {
      maxDist = currentDist;
      farthestCoord = current;
    }

    for (const dir of cardinalDirs) {
      const nx = current.x + dir.dx;
      const nz = current.z + dir.dz;

      if (
        nx >= 0 &&
        nx < width &&
        nz >= 0 &&
        nz < height &&
        grid[nz][nx] === 0 &&
        !visited[nz][nx]
      ) {
        visited[nz][nx] = true;
        const nextCoord = { x: nx, z: nz };
        queue.push(nextCoord);
        parentMap.set(key(nextCoord), current);
        distMap.set(key(nextCoord), currentDist + 1);
      }
    }
  }

  // Reconstruct shortest solution path to the farthest coordinate
  const path: GridCoord[] = [];
  let curr: GridCoord | null = farthestCoord;
  while (curr) {
    path.unshift(curr);
    curr = parentMap.get(key(curr)) || null;
  }

  return {
    farthestCoord,
    distance: maxDist,
    path,
  };
}
