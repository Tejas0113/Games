import React from 'react';
import { Player, GameStatus, WinResult, GameMode } from '../types';
import { Trophy, Frown, Equal, Play, RotateCcw, Sparkles } from 'lucide-react';
import { soundManager } from '../utils/soundEffects';
import { motion } from 'motion/react';

interface WinModalProps {
  gameStatus: GameStatus;
  winResult: WinResult | null;
  mode: GameMode;
  userPlayer: Player;
  onPlayAgain: () => void;
  onNewGame: () => void;
}

export const WinModal: React.FC<WinModalProps> = ({
  gameStatus,
  winResult,
  mode,
  userPlayer,
  onPlayAgain,
  onNewGame,
}) => {
  if (gameStatus !== 'won' && gameStatus !== 'draw') return null;

  const isDraw = gameStatus === 'draw';
  const winner = winResult?.winner;

  let title = '';
  let subtitle = '';
  let accentColor = 'from-cyan-400 to-blue-500';
  let borderColor = 'border-cyan-500/40';
  let icon = <Trophy className="w-8 h-8 text-cyan-400" />;

  if (isDraw) {
    title = 'DRAW';
    subtitle = 'Well played! A perfectly balanced match.';
    accentColor = 'from-neutral-300 to-neutral-400';
    borderColor = 'border-neutral-700';
    icon = <Equal className="w-8 h-8 text-neutral-300" />;
  } else if (mode === 'ai') {
    if (winner === userPlayer) {
      title = 'YOU WIN';
      subtitle = 'Brilliant strategy! You outsmarted the AI.';
      accentColor = 'from-cyan-400 via-emerald-400 to-blue-500';
      borderColor = 'border-emerald-500/40';
      icon = <Trophy className="w-8 h-8 text-emerald-400" />;
    } else {
      title = 'YOU LOSE';
      subtitle = 'The AI found a winning combination. Try another round!';
      accentColor = 'from-rose-400 to-amber-500';
      borderColor = 'border-rose-500/40';
      icon = <Frown className="w-8 h-8 text-rose-400" />;
    }
  } else {
    title = `PLAYER ${winner} WINS`;
    subtitle = `Congratulations to Player ${winner} for taking the victory!`;
    accentColor = winner === 'X' ? 'from-cyan-400 to-blue-500' : 'from-amber-400 to-orange-500';
    borderColor = winner === 'X' ? 'border-cyan-500/40' : 'border-amber-500/40';
    icon = <Trophy className={`w-8 h-8 ${winner === 'X' ? 'text-cyan-400' : 'text-amber-400'}`} />;
  }

  return (
    <div
      id="win-draw-modal-overlay"
      className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-300"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 15 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className={`max-w-sm w-full bg-neutral-950/95 border ${borderColor} rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black flex flex-col items-center text-center gap-5`}
      >
        {/* Visual Icon Badge */}
        <div className="w-16 h-16 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center shadow-lg">
          {icon}
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-1.5">
          <h2
            className={`text-2xl sm:text-3xl font-black uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r ${accentColor}`}
          >
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="w-full space-y-2.5 pt-2">
          <button
            id="modal-play-again-btn"
            onClick={() => {
              soundManager.playButtonClick();
              onPlayAgain();
            }}
            className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-cyan-950/50 transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Play Again</span>
          </button>

          <button
            id="modal-new-game-btn"
            onClick={() => {
              soundManager.playButtonClick();
              onNewGame();
            }}
            className="w-full py-2.5 px-5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 text-neutral-300 font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Change Game Mode</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
