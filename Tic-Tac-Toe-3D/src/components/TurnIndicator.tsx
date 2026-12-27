import React from 'react';
import { Player, GameMode, GameStatus } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Cpu, User } from 'lucide-react';

interface TurnIndicatorProps {
  currentPlayer: Player;
  isAiThinking: boolean;
  gameStatus: GameStatus;
  mode: GameMode;
  userPlayer: Player;
}

export const TurnIndicator: React.FC<TurnIndicatorProps> = ({
  currentPlayer,
  isAiThinking,
  gameStatus,
  mode,
  userPlayer,
}) => {
  if (gameStatus !== 'playing') return null;

  const isUserTurn = mode === 'ai' ? currentPlayer === userPlayer : true;
  const isAiTurn = mode === 'ai' && currentPlayer !== userPlayer;

  let label = '';
  if (mode === 'ai') {
    if (isAiThinking) {
      label = "AI IS CALCULATING...";
    } else if (isUserTurn) {
      label = "YOUR TURN";
    } else {
      label = "AI'S TURN";
    }
  } else {
    label = currentPlayer === 'X' ? 'PLAYER X TURN' : 'PLAYER O TURN';
  }

  const isX = currentPlayer === 'X';

  return (
    <div id="turn-indicator-wrapper" className="flex items-center justify-center my-2 pointer-events-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentPlayer}-${isAiThinking}`}
          initial={{ opacity: 0, y: 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.96 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className={`flex items-center gap-2.5 px-4 py-2 rounded-full border backdrop-blur-md shadow-lg transition-colors ${
            isX
              ? 'bg-neutral-950/80 border-cyan-500/40 text-cyan-200 shadow-cyan-950/40'
              : 'bg-neutral-950/80 border-amber-500/40 text-amber-200 shadow-amber-950/40'
          }`}
        >
          {/* Symbol Icon Badge */}
          <div
            className={`w-5 h-5 rounded-full flex items-center justify-center font-black text-xs ${
              isX
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-400/40'
                : 'bg-amber-500/20 text-amber-400 border border-amber-400/40'
            }`}
          >
            {isX ? '✕' : '○'}
          </div>

          {/* Text Status */}
          <span className="text-xs sm:text-sm font-semibold tracking-wider font-mono">
            {label}
          </span>

          {/* Animated Pulse Dot */}
          <span className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isX ? 'bg-cyan-400' : 'bg-amber-400'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isX ? 'bg-cyan-500' : 'bg-amber-500'
              }`}
            />
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
