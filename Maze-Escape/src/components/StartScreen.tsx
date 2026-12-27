import React from 'react';
import { BestScores, MAZE_CONFIGS, MazeSizeKey } from '../types';
import { Play, Sparkles, Trophy, Navigation, Volume2, VolumeX, ShieldAlert } from 'lucide-react';
import { sound } from '../utils/audio';

interface StartScreenProps {
  selectedSize: MazeSizeKey;
  onSelectSize: (size: MazeSizeKey) => void;
  onStartGame: () => void;
  bestScores: BestScores;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  selectedSize,
  onSelectSize,
  onStartGame,
  bestScores,
  isMuted,
  onToggleMute,
}) => {
  const formatTime = (secs?: number) => {
    if (secs === undefined || secs === null) return '--:--';
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const tenths = Math.floor((secs % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${tenths}`;
  };

  return (
    <div
      id="start-screen-overlay"
      className="absolute inset-0 z-30 flex flex-col items-center justify-between p-4 sm:p-8 bg-slate-950/75 backdrop-blur-md overflow-y-auto"
    >
      {/* Top right mute button */}
      <div className="w-full max-w-4xl flex justify-end">
        <button
          id="start-screen-sound-toggle"
          onClick={onToggleMute}
          className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 text-slate-300 hover:text-cyan-400 backdrop-blur-md transition-all shadow-lg"
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {isMuted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Main Hero Section */}
      <div className="w-full max-w-xl flex flex-col items-center text-center my-auto py-6">
        {/* Glowing cyber title logo */}
        <div className="relative mb-3 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 text-xs font-mono tracking-widest uppercase mb-4 shadow-[0_0_15px_rgba(6,182,212,0.25)]">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Procedural 3D Labyrinth</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-100 to-cyan-400 font-mono drop-shadow-[0_0_25px_rgba(34,211,238,0.4)]">
            MAZE ESCAPE
          </h1>
          <p className="mt-2 text-base sm:text-lg text-slate-300 font-light tracking-wide">
            Find the way out.
          </p>
        </div>

        {/* Maze Size Selector Cards */}
        <div className="w-full mt-6 mb-8">
          <label className="block text-xs font-mono uppercase tracking-widest text-cyan-400 mb-3 text-left sm:text-center">
            Select Maze Dimension
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(Object.keys(MAZE_CONFIGS) as MazeSizeKey[]).map((key) => {
              const cfg = MAZE_CONFIGS[key];
              const isSelected = selectedSize === key;
              const bestTime = bestScores[key];

              return (
                <button
                  key={key}
                  id={`maze-size-btn-${key}`}
                  onClick={() => {
                    sound.playUiClick();
                    onSelectSize(key);
                  }}
                  onMouseEnter={() => sound.playUiHover()}
                  className={`relative p-3.5 sm:p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between ${
                    isSelected
                      ? 'bg-cyan-950/70 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.25)] ring-2 ring-cyan-400/50 scale-[1.02]'
                      : 'bg-slate-900/60 hover:bg-slate-800/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-sm sm:text-base font-bold font-mono ${
                          isSelected ? 'text-cyan-200' : 'text-slate-200'
                        }`}
                      >
                        {cfg.label}
                      </span>
                      <span className="text-[11px] font-mono text-cyan-400/80 font-semibold">
                        {cfg.gridSize}×{cfg.gridSize}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-400 line-clamp-1">
                      {cfg.estTime}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono text-amber-300">
                    <Trophy className="w-3 h-3 text-amber-400 shrink-0" />
                    <span>Best: {formatTime(bestTime)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Start Game Main CTA Button */}
        <button
          id="start-game-button"
          onClick={() => {
            sound.playUiClick();
            onStartGame();
          }}
          onMouseEnter={() => sound.playUiHover()}
          className="group relative w-full sm:w-80 py-4 px-8 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono font-bold text-lg tracking-widest uppercase transition-all duration-200 shadow-[0_0_30px_rgba(34,211,238,0.45)] hover:shadow-[0_0_45px_rgba(34,211,238,0.7)] active:scale-95 flex items-center justify-center gap-3 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current transition-transform group-hover:scale-110" />
          <span>START GAME</span>
        </button>

        {/* Controls Quick Hints */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-1.5 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="text-cyan-400 font-bold">WASD / ARROWS</span>
            <span>Navigate</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800">
            <Navigation className="w-3.5 h-3.5 text-cyan-400" />
            <span>Virtual Joystick on Touch</span>
          </div>
        </div>
      </div>

      {/* Footer credits / info */}
      <footer className="text-xs text-slate-500 font-mono tracking-wider">
        Procedural Generation · Continuous 3D Flow · Instant Replay
      </footer>
    </div>
  );
};
