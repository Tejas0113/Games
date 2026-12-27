import React from 'react';
import { GameMode, AIDifficulty } from '../types';
import { Cpu, Users, X, Check } from 'lucide-react';
import { soundManager } from '../utils/soundEffects';
import { motion } from 'motion/react';

interface ModeSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMode: GameMode;
  currentDifficulty: AIDifficulty;
  onApply: (mode: GameMode, difficulty: AIDifficulty) => void;
}

export const ModeSelectModal: React.FC<ModeSelectModalProps> = ({
  isOpen,
  onClose,
  currentMode,
  currentDifficulty,
  onApply,
}) => {
  const [selectedMode, setSelectedMode] = React.useState<GameMode>(currentMode);
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<AIDifficulty>(currentDifficulty);

  React.useEffect(() => {
    if (isOpen) {
      setSelectedMode(currentMode);
      setSelectedDifficulty(currentDifficulty);
    }
  }, [isOpen, currentMode, currentDifficulty]);

  if (!isOpen) return null;

  const handleSave = () => {
    soundManager.playButtonClick();
    onApply(selectedMode, selectedDifficulty);
    onClose();
  };

  return (
    <div
      id="mode-select-modal-overlay"
      className="fixed inset-0 bg-black/65 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 10 }}
        className="max-w-md w-full bg-neutral-950/95 border border-neutral-800/90 rounded-2xl p-6 shadow-2xl space-y-5"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Select Game Mode
            </h3>
            <p className="text-xs text-neutral-400">Choose your opponent and difficulty</p>
          </div>
          <button
            onClick={() => {
              soundManager.playButtonClick();
              onClose();
            }}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-all"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Options */}
        <div className="space-y-3">
          <button
            onClick={() => {
              soundManager.playButtonClick();
              setSelectedMode('ai');
            }}
            className={`w-full p-3.5 rounded-xl border flex items-center justify-between transition-all ${
              selectedMode === 'ai'
                ? 'bg-neutral-900 border-cyan-500/60 shadow-md shadow-cyan-950/20'
                : 'bg-neutral-900/40 border-neutral-800 hover:border-neutral-700'
            }`}
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Play vs AI</h4>
                <p className="text-xs text-neutral-400">Challenge our smart algorithms</p>
              </div>
            </div>
            {selectedMode === 'ai' && <Check className="w-5 h-5 text-cyan-400" />}
          </button>

          <button
            onClick={() => {
              soundManager.playButtonClick();
              setSelectedMode('pvp');
            }}
            className={`w-full p-3.5 rounded-xl border flex items-center justify-between transition-all ${
              selectedMode === 'pvp'
                ? 'bg-neutral-900 border-amber-500/60 shadow-md shadow-amber-950/20'
                : 'bg-neutral-900/40 border-neutral-800 hover:border-neutral-700'
            }`}
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Two Players</h4>
                <p className="text-xs text-neutral-400">Pass and play on the same device</p>
              </div>
            </div>
            {selectedMode === 'pvp' && <Check className="w-5 h-5 text-amber-400" />}
          </button>
        </div>

        {/* AI Difficulty Section */}
        {selectedMode === 'ai' && (
          <div className="space-y-2 pt-2 border-t border-neutral-800/80">
            <div className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              AI Difficulty
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['easy', 'medium', 'hard'] as AIDifficulty[]).map((diff) => (
                <button
                  key={diff}
                  onClick={() => {
                    soundManager.playButtonClick();
                    setSelectedDifficulty(diff);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${
                    selectedDifficulty === diff
                      ? diff === 'hard'
                        ? 'bg-rose-500/20 border-rose-500/60 text-rose-300'
                        : diff === 'medium'
                        ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                        : 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                      : 'bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
            {selectedDifficulty === 'hard' && (
              <p className="text-[11px] text-rose-400/90 font-mono">
                * Hard mode runs the Minimax recursion algorithm.
              </p>
            )}
          </div>
        )}

        {/* Save & Apply Button */}
        <div className="pt-2">
          <button
            onClick={handleSave}
            className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-950/50 transition-all active:scale-98"
          >
            Apply & Start New Match
          </button>
        </div>
      </motion.div>
    </div>
  );
};
