import React, { useRef, useEffect } from 'react';
import { GridCoord, MazeData } from '../types';

interface MinimapProps {
  mazeData: MazeData;
  playerGridCoord: GridCoord;
  showSolution?: boolean;
}

export const Minimap: React.FC<MinimapProps> = ({
  mazeData,
  playerGridCoord,
  showSolution = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 110;
    canvas.width = size;
    canvas.height = size;

    ctx.clearRect(0, 0, size, size);

    const cellW = size / mazeData.width;
    const cellH = size / mazeData.height;

    // Draw background
    ctx.fillStyle = 'rgba(6, 13, 26, 0.85)';
    ctx.fillRect(0, 0, size, size);

    // Draw maze walls
    ctx.fillStyle = '#1e293b';
    for (let z = 0; z < mazeData.height; z++) {
      for (let x = 0; x < mazeData.width; x++) {
        if (mazeData.grid[z][x] === 1) {
          ctx.fillRect(x * cellW, z * cellH, Math.ceil(cellW), Math.ceil(cellH));
        }
      }
    }

    // Draw solution path if requested
    if (showSolution && mazeData.solutionPath) {
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      mazeData.solutionPath.forEach((p, idx) => {
        const px = (p.x + 0.5) * cellW;
        const py = (p.z + 0.5) * cellH;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    // Draw Start / Entrance
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(
      (mazeData.start.x + 0.5) * cellW,
      (mazeData.start.z + 0.5) * cellH,
      cellW * 0.9,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw Exit Portal with pulsing glow
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.arc(
      (mazeData.exit.x + 0.5) * cellW,
      (mazeData.exit.z + 0.5) * cellH,
      cellW * 1.1,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw Player marker
    ctx.fillStyle = '#00f0ff';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(
      (playerGridCoord.x + 0.5) * cellW,
      (playerGridCoord.z + 0.5) * cellH,
      Math.max(2.5, cellW * 1.0),
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;
  }, [mazeData, playerGridCoord, showSolution]);

  return (
    <div
      id="minimap-panel"
      className="p-1.5 rounded-xl bg-slate-950/70 border border-cyan-500/30 backdrop-blur-md shadow-lg shadow-black/60 flex flex-col items-center gap-1 select-none"
    >
      <div className="flex items-center justify-between w-full px-1 text-[10px] uppercase font-mono tracking-wider text-cyan-400 font-semibold">
        <span>RADAR</span>
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
      </div>
      <canvas
        ref={canvasRef}
        className="rounded-lg border border-slate-800"
        style={{ width: 110, height: 110 }}
      />
    </div>
  );
};
