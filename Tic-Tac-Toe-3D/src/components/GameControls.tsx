import React from 'react';
import { GameMode, AIDifficulty, GameStatus } from '../types';
import { RotateCcw, Shuffle, Sparkles, Layers } from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

interface GameControlsProps {
  onRestart: () => void;
  onNewGame: () => void;
  onOpenModeSelect: () => void;
  mode: GameMode;
  difficulty: AIDifficulty;
  gameStatus: GameStatus;
}

export const GameControls: React.FC<GameControlsProps> = ({
  onRestart,
  onNewGame,
  onOpenModeSelect,
  mode,
  difficulty,
  gameStatus,
}) => {
  return (
    <footer
      id="bottom-game-controls"
      className="w-full max-w-xl mx-auto px-4 pb-6 pt-2 flex flex-col items-center gap-3 z-20"
    >
      {/* Primary Action Buttons */}
      <div className="flex items-center gap-3 w-full justify-center">
        <button
          id="restart-round-btn"
          onClick={() => {
            soundManager.playButtonClick();
            onRestart();
          }}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700/70 hover:border-neutral-500 text-xs sm:text-sm font-medium text-neutral-200 hover:text-white transition-all shadow-md active:scale-95"
        >
          <RotateCcw className="w-3.5 h-3.5 text-neutral-400" />
          <span>Restart Round</span>
        </button>

        <button
          id="change-mode-btn"
          onClick={() => {
            soundManager.playButtonClick();
            onOpenModeSelect();
          }}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700/70 hover:border-neutral-500 text-xs sm:text-sm font-medium text-neutral-200 hover:text-white transition-all shadow-md active:scale-95"
        >
          <Layers className="w-3.5 h-3.5 text-neutral-400" />
          <span>Game Mode</span>
        </button>
      </div>

      {/* Subtle Hint / Info Text */}
      <div className="flex items-center gap-2 text-[11px] text-neutral-400 tracking-wide">
        <span>Click any empty 3D cell to place your piece</span>
        <span>•</span>
        <span>Move cursor to tilt board</span>
      </div>
    </footer>
  );
};
