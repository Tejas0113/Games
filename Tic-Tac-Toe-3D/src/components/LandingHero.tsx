import React from 'react';
import { GameMode, AIDifficulty } from '../types';
import { Play, Cpu, Users, Zap, Shield, Sparkles } from 'lucide-react';
import { soundManager } from '../utils/soundEffects';
import { motion } from 'motion/react';

interface LandingHeroProps {
  onStartGame: (mode: GameMode, difficulty: AIDifficulty) => void;
  selectedMode: GameMode;
  setSelectedMode: (mode: GameMode) => void;
  selectedDifficulty: AIDifficulty;
  setSelectedDifficulty: (diff: AIDifficulty) => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onStartGame,
  selectedMode,
  setSelectedMode,
  selectedDifficulty,
  setSelectedDifficulty,
}) => {
  return (
    <div
      id="landing-hero-overlay"
      className="absolute inset-0 flex flex-col items-center justify-between p-6 sm:p-10 pointer-events-none z-30 overflow-y-auto"
    >
      {/* Top Header Badge */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="pointer-events-auto flex items-center gap-2 px-4 py-1.5 rounded-full bg-neutral-900/80 backdrop-blur-md border border-neutral-700/60 shadow-lg text-xs font-mono tracking-widest text-cyan-400"
      >
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
        <span>CINEMATIC 3D ENGINE</span>
      </motion.div>

      {/* Center Title & Action Cards */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.1, ease: 'easeOut' }}
        className="pointer-events-auto max-w-md w-full my-auto flex flex-col items-center text-center gap-6"
      >
        {/* Title & Subtitle */}
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white uppercase drop-shadow-2xl">
            TIC TAC TOE
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 font-light tracking-wide max-w-sm mx-auto">
            A classic game, reimagined in 3D.
          </p>
        </div>

        {/* Mode Selector Card */}
        <div className="w-full bg-neutral-950/80 backdrop-blur-xl border border-neutral-800/90 rounded-2xl p-5 shadow-2xl space-y-4">
          {/* Mode Switch Buttons */}
          <div className="grid grid-cols-2 gap-2.5 p-1 bg-neutral-900/90 rounded-xl border border-neutral-800">
            <button
              id="landing-mode-ai-btn"
              onClick={() => {
                soundManager.playButtonClick();
                setSelectedMode('ai');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                selectedMode === 'ai'
                  ? 'bg-neutral-800 text-cyan-400 shadow-md border border-cyan-500/30'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>Play with AI</span>
            </button>

            <button
              id="landing-mode-pvp-btn"
              onClick={() => {
                soundManager.playButtonClick();
                setSelectedMode('pvp');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                selectedMode === 'pvp'
                  ? 'bg-neutral-800 text-amber-400 shadow-md border border-amber-500/30'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Two Players</span>
            </button>
          </div>

          {/* Difficulty Selection (Only if AI mode) */}
          {selectedMode === 'ai' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2 pt-1"
            >
              <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 text-left px-1">
                AI Difficulty Level
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['easy', 'medium', 'hard'] as AIDifficulty[]).map((diff) => (
                  <button
                    key={diff}
                    id={`diff-btn-${diff}`}
                    onClick={() => {
                      soundManager.playButtonClick();
                      setSelectedDifficulty(diff);
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${
                      selectedDifficulty === diff
                        ? diff === 'hard'
                          ? 'bg-rose-500/20 border-rose-500/60 text-rose-300 shadow-sm'
                          : diff === 'medium'
                          ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 shadow-sm'
                          : 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300 shadow-sm'
                        : 'bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
              {selectedDifficulty === 'hard' && (
                <p className="text-[11px] text-rose-400/80 font-mono text-left px-1">
                  * Powered by Minimax algorithm (Nearly Unbeatable)
                </p>
              )}
            </motion.div>
          )}

          {/* Primary PLAY GAME Button */}
          <button
            id="start-game-hero-btn"
            onClick={() => {
              soundManager.playButtonClick();
              onStartGame(selectedMode, selectedDifficulty);
            }}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:via-blue-500 hover:to-indigo-500 text-white font-bold text-sm tracking-wider uppercase shadow-xl shadow-cyan-950/50 hover:shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>PLAY GAME</span>
          </button>
        </div>
      </motion.div>

      {/* Bottom Features / Highlights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
        className="pointer-events-auto flex items-center justify-center gap-6 text-xs text-neutral-400"
      >
        <div className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-cyan-400" />
          <span>Realtime Physics & Lighting</span>
        </div>
        <div className="hidden sm:flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-amber-400" />
          <span>Minimax Unbeatable AI</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Spatial Web Audio</span>
        </div>
      </motion.div>
    </div>
  );
};
