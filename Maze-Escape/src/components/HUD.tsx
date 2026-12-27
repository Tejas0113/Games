import React from 'react';
import { CameraViewMode, MazeSizeConfig } from '../types';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  Pause,
  Eye,
  Compass,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { sound } from '../utils/audio';

interface HUDProps {
  elapsedTime: number; // in seconds
  moveCount: number;
  mazeConfig: MazeSizeConfig;
  viewMode: CameraViewMode;
  isMuted: boolean;
  showMinimap: boolean;
  showSolutionPath: boolean;
  onToggleMute: () => void;
  onCycleViewMode: () => void;
  onToggleMinimap: () => void;
  onToggleSolution: () => void;
  onPause: () => void;
  onRestart: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  elapsedTime,
  moveCount,
  mazeConfig,
  viewMode,
  isMuted,
  showMinimap,
  showSolutionPath,
  onToggleMute,
  onCycleViewMode,
  onToggleMinimap,
  onToggleSolution,
  onPause,
  onRestart,
}) => {
  // Format mm:ss.s
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    const tenths = Math.floor((secs % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${remainingSecs
      .toString()
      .padStart(2, '0')}.${tenths}`;
  };

  const getViewModeLabel = (mode: CameraViewMode) => {
    switch (mode) {
      case 'isometric':
        return 'ISO 3D';
      case 'topdown':
        return 'TOP-DOWN';
      case 'firstperson':
        return 'POV';
    }
  };

  return (
    <header
      id="in-game-hud"
      className="absolute top-0 left-0 right-0 p-3 sm:p-5 flex flex-col gap-2 z-20 pointer-events-none select-none"
    >
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: Brand & Size tag */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          <div className="px-3.5 py-1.5 rounded-xl bg-slate-950/80 border border-cyan-500/30 backdrop-blur-md shadow-lg shadow-cyan-950/30 flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse" />
            <h1 className="text-xs sm:text-sm font-bold tracking-widest text-cyan-300 uppercase font-mono">
              MAZE ESCAPE
            </h1>
          </div>

          <div className="hidden sm:flex items-center px-2.5 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800 backdrop-blur-md text-[11px] font-mono font-medium text-slate-300">
            {mazeConfig.label} ({mazeConfig.gridSize}×{mazeConfig.gridSize})
          </div>
        </div>

        {/* Center: Live Timer & Move Counter */}
        <div className="flex items-center gap-2 sm:gap-4 pointer-events-auto">
          {/* Timer */}
          <div
            id="hud-timer-badge"
            className="px-3 sm:px-4 py-1.5 rounded-xl bg-slate-950/80 border border-cyan-500/40 backdrop-blur-md shadow-lg shadow-black/40 flex items-center gap-2"
          >
            <span className="text-[10px] sm:text-xs font-mono uppercase text-cyan-400/80">TIME</span>
            <span className="font-mono text-sm sm:text-base font-bold tracking-wider text-cyan-200">
              {formatTime(elapsedTime)}
            </span>
          </div>

          {/* Move Counter */}
          <div
            id="hud-moves-badge"
            className="px-3 sm:px-4 py-1.5 rounded-xl bg-slate-950/80 border border-slate-700/60 backdrop-blur-md shadow-lg shadow-black/40 flex items-center gap-2"
          >
            <span className="text-[10px] sm:text-xs font-mono uppercase text-slate-400">MOVES</span>
            <span className="font-mono text-sm sm:text-base font-bold tracking-wider text-slate-100">
              {moveCount}
            </span>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
          {/* Camera View Angle Toggle */}
          <button
            id="hud-view-mode-button"
            onClick={() => {
              sound.playUiClick();
              onCycleViewMode();
            }}
            title="Switch Camera View"
            className="p-2 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 backdrop-blur-md transition-all active:scale-95 shadow-md flex items-center gap-1.5"
          >
            <Eye className="w-4 h-4 text-cyan-400" />
            <span className="hidden md:inline text-[10px] font-mono uppercase font-bold text-cyan-300">
              {getViewModeLabel(viewMode)}
            </span>
          </button>

          {/* Minimap Toggle */}
          <button
            id="hud-radar-toggle-button"
            onClick={() => {
              sound.playUiClick();
              onToggleMinimap();
            }}
            title="Toggle Navigation Radar"
            className={`p-2 rounded-xl border backdrop-blur-md transition-all active:scale-95 shadow-md ${
              showMinimap
                ? 'bg-cyan-950/70 border-cyan-400/60 text-cyan-300 ring-1 ring-cyan-400/40'
                : 'bg-slate-950/80 hover:bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Compass className="w-4 h-4" />
          </button>

          {/* Hint / Solution Path Toggle */}
          <button
            id="hud-hint-toggle-button"
            onClick={() => {
              sound.playUiClick();
              onToggleSolution();
            }}
            title="Toggle Solution Path Glow"
            className={`p-2 rounded-xl border backdrop-blur-md transition-all active:scale-95 shadow-md ${
              showSolutionPath
                ? 'bg-emerald-950/70 border-emerald-400/60 text-emerald-300 ring-1 ring-emerald-400/40'
                : 'bg-slate-950/80 hover:bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </button>

          {/* Audio Mute Toggle */}
          <button
            id="hud-sound-toggle-button"
            onClick={() => {
              onToggleMute();
            }}
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            className={`p-2 rounded-xl border backdrop-blur-md transition-all active:scale-95 shadow-md ${
              isMuted
                ? 'bg-slate-950/80 border-rose-900/60 text-rose-400'
                : 'bg-slate-950/80 hover:bg-slate-900 border-slate-800 text-cyan-300'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Restart Button */}
          <button
            id="hud-restart-button"
            onClick={() => {
              sound.playUiClick();
              onRestart();
            }}
            title="Generate New Maze & Restart"
            className="p-2 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 backdrop-blur-md transition-all active:scale-95 shadow-md"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Pause Button */}
          <button
            id="hud-pause-button"
            onClick={() => {
              sound.playUiClick();
              onPause();
            }}
            title="Pause Game"
            className="p-2 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 backdrop-blur-md transition-all active:scale-95 shadow-md"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
