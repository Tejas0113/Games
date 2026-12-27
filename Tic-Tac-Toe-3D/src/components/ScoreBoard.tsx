import React from 'react';
import { ScoreState, GameMode, AIDifficulty, Player } from '../types';
import { Volume2, VolumeX, RotateCcw, Info, Sparkles, User, Cpu } from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface ScoreBoardProps {
  score: ScoreState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onResetScore: () => void;
  onOpenInfo: () => void;
  onOpenModeSelect: () => void;
  mode: GameMode;
  difficulty: AIDifficulty;
  currentPlayer: Player;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  score,
  soundEnabled,
  onToggleSound,
  onResetScore,
  onOpenInfo,
  onOpenModeSelect,
  mode,
  difficulty,
}) => {
  return (
    <header
      id="main-scoreboard-header"
      className="w-full max-w-4xl mx-auto px-4 pt-4 sm:pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4 z-20"
    >
      {/* Brand Title & Mode Pill */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-700/60 flex items-center justify-center shadow-lg shadow-black/40">
            <span className="text-sm font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-cyan-400 to-blue-500">
              3D
            </span>
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
              TIC TAC TOE
            </h1>
          </div>
        </div>

        {/* Current Mode Badge Button */}
        <button
          id="mode-badge-btn"
          onClick={() => {
            soundManager.playButtonClick();
            onOpenModeSelect();
          }}
          className="group flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700/60 hover:border-neutral-500 text-xs text-neutral-300 transition-all shadow-sm active:scale-95"
          title="Change game mode or difficulty"
        >
          {mode === 'ai' ? (
            <>
              <Cpu className="w-3 h-3 text-cyan-400" />
              <span className="capitalize">{difficulty} AI</span>
            </>
          ) : (
            <>
              <User className="w-3 h-3 text-amber-400" />
              <span>2 Players</span>
            </>
          )}
          <span className="text-[10px] text-neutral-400 group-hover:text-neutral-200">▾</span>
        </button>
      </div>

      {/* Center Compact Scoreboard */}
      <div
        id="compact-scoreboard"
        className="flex items-center bg-neutral-900/80 backdrop-blur-md border border-neutral-800/80 rounded-full px-4 py-1.5 shadow-xl shadow-black/30 text-xs sm:text-sm font-medium tracking-wide"
      >
        <div className="flex items-center gap-2 pr-3 border-r border-neutral-800">
          <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 font-bold text-[11px]">
            ✕
          </span>
          <span className="text-neutral-400">X —</span>
          <span className="text-white font-semibold font-mono">{score.x}</span>
        </div>

        <div className="flex items-center gap-2 px-3 border-r border-neutral-800">
          <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 font-bold text-[11px]">
            ○
          </span>
          <span className="text-neutral-400">O —</span>
          <span className="text-white font-semibold font-mono">{score.o}</span>
        </div>

        <div className="flex items-center gap-2 pl-3">
          <span className="text-neutral-400">DRAW —</span>
          <span className="text-neutral-300 font-semibold font-mono">{score.draws}</span>
        </div>
      </div>

      {/* Quick Action Buttons (Sound, Rules, Reset Score) */}
      <div className="flex items-center gap-2">
        <button
          id="sound-toggle-btn"
          onClick={() => {
            soundManager.playButtonClick();
            onToggleSound();
          }}
          className={`p-2 rounded-full border transition-all active:scale-95 ${
            soundEnabled
              ? 'bg-neutral-900/80 border-neutral-700/60 text-cyan-400 hover:border-cyan-500/50 hover:bg-neutral-800'
              : 'bg-neutral-900/50 border-neutral-800 text-neutral-400 hover:text-neutral-200'
          }`}
          title={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          aria-label="Toggle Sound"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        <button
          id="info-modal-btn"
          onClick={() => {
            soundManager.playButtonClick();
            onOpenInfo();
          }}
          className="p-2 rounded-full bg-neutral-900/80 border border-neutral-700/60 text-neutral-300 hover:text-white hover:border-neutral-500 hover:bg-neutral-800 transition-all active:scale-95"
          title="Game Info & Controls"
          aria-label="Game Info"
        >
          <Info className="w-4 h-4" />
        </button>

        <button
          id="reset-score-btn"
          onClick={() => {
            soundManager.playButtonClick();
            onResetScore();
          }}
          className="p-2 rounded-full bg-neutral-900/80 border border-neutral-700/60 text-neutral-400 hover:text-rose-400 hover:border-rose-500/40 hover:bg-neutral-800 transition-all active:scale-95"
          title="Reset score"
          aria-label="Reset Score"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
