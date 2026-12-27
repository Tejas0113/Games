import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { GameStats, MAZE_CONFIGS } from '../types';
import { Play, RotateCcw, Trophy, Star, Clock, Footprints, Layers, Sparkles } from 'lucide-react';
import { sound } from '../utils/audio';

interface CompletionModalProps {
  stats: GameStats;
  shortestPathLength: number;
  onPlayAgain: () => void;
  onSelectSize: () => void;
}

export const CompletionModal: React.FC<CompletionModalProps> = ({
  stats,
  shortestPathLength,
  onPlayAgain,
  onSelectSize,
}) => {
  useEffect(() => {
    // Fire celebratory confetti burst
    const end = Date.now() + 1500;
    const colors = ['#00f0ff', '#38bdf8', '#a855f7', '#10b981', '#f59e0b'];

    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: colors,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();
  }, []);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const tenths = Math.floor((secs % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${tenths}`;
  };

  const mazeConfig = MAZE_CONFIGS[stats.mazeSize];
  const efficiency = Math.min(100, Math.round((shortestPathLength / Math.max(1, stats.moveCount)) * 100));

  return (
    <div
      id="completion-modal-overlay"
      className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-lg animate-fade-in select-none"
    >
      <div className="relative w-full max-w-md p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.3)] text-center flex flex-col items-center">
        {/* Glow effect backdrop */}
        <div className="absolute -top-12 w-24 h-24 rounded-full bg-cyan-500/30 blur-2xl pointer-events-none" />

        {/* Header Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-400/50 text-cyan-300 text-xs font-mono tracking-widest uppercase mb-3 shadow-[0_0_15px_rgba(34,211,238,0.3)]">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>PORTAL REACHED</span>
        </div>

        {/* Heading */}
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-sky-100 to-cyan-400 font-mono">
          MAZE ESCAPED
        </h2>

        {/* Personal Best Alert */}
        {stats.isPersonalBest && (
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/60 text-amber-300 text-xs font-mono font-bold">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>NEW RECORD!</span>
          </div>
        )}

        {/* Star Rating */}
        <div className="flex items-center justify-center gap-2 my-4">
          {[1, 2, 3].map((star) => (
            <Star
              key={star}
              className={`w-7 h-7 sm:w-8 sm:h-8 transition-transform duration-300 ${
                star <= stats.rating
                  ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_10px_#f59e0b] scale-110'
                  : 'text-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Stats Grid */}
        <div className="w-full grid grid-cols-2 gap-2.5 my-4">
          {/* Time */}
          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col items-center">
            <div className="flex items-center gap-1 text-[11px] font-mono text-cyan-400 uppercase">
              <Clock className="w-3 h-3" />
              <span>TIME</span>
            </div>
            <span className="mt-1 text-lg sm:text-xl font-bold font-mono text-slate-100">
              {formatTime(stats.timeSeconds)}
            </span>
          </div>

          {/* Moves */}
          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col items-center">
            <div className="flex items-center gap-1 text-[11px] font-mono text-cyan-400 uppercase">
              <Footprints className="w-3 h-3" />
              <span>MOVES</span>
            </div>
            <span className="mt-1 text-lg sm:text-xl font-bold font-mono text-slate-100">
              {stats.moveCount}
            </span>
          </div>

          {/* Maze Size */}
          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col items-center">
            <div className="flex items-center gap-1 text-[11px] font-mono text-cyan-400 uppercase">
              <Layers className="w-3 h-3" />
              <span>MAZE</span>
            </div>
            <span className="mt-1 text-sm sm:text-base font-bold font-mono text-slate-200">
              {mazeConfig.label} ({mazeConfig.gridSize}×{mazeConfig.gridSize})
            </span>
          </div>

          {/* Path Efficiency */}
          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col items-center">
            <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-400 uppercase">
              <Sparkles className="w-3 h-3" />
              <span>EFFICIENCY</span>
            </div>
            <span className="mt-1 text-sm sm:text-base font-bold font-mono text-emerald-300">
              {efficiency}% (Opt: {shortestPathLength})
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col sm:flex-row gap-3 mt-4">
          <button
            id="play-again-button"
            onClick={() => {
              sound.playUiClick();
              onPlayAgain();
            }}
            onMouseEnter={() => sound.playUiHover()}
            className="flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono font-bold text-sm tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(34,211,238,0.4)] active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>PLAY AGAIN</span>
          </button>

          <button
            id="select-size-button"
            onClick={() => {
              sound.playUiClick();
              onSelectSize();
            }}
            onMouseEnter={() => sound.playUiHover()}
            className="py-3.5 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono font-semibold text-sm tracking-wider uppercase transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            <span>SELECT SIZE</span>
          </button>
        </div>
      </div>
    </div>
  );
};
