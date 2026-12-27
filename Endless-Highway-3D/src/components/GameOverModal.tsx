import React, { useEffect } from 'react';
import { RotateCcw, Home, Car, Trophy, Award, Zap, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import { GameStats } from '../game/types';
import { audioManager } from '../game/audio';

interface GameOverModalProps {
  stats: GameStats;
  onRestart: () => void;
  onMainMenu: () => void;
  onGarage: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  onRestart,
  onMainMenu,
  onGarage,
}) => {
  const distKm = (stats.distanceMeters / 1000).toFixed(2);
  const bestKm = (stats.bestDistanceMeters / 1000).toFixed(2);

  useEffect(() => {
    if (stats.isNewRecord) {
      // Fire celebratory confetti!
      try {
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#ef4444', '#06b6d4', '#10b981'],
        });
      } catch {
        // Ignored
      }
    }
  }, [stats.isNewRecord]);

  const handleAction = (cb: () => void) => {
    audioManager.playClick();
    cb();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md select-none animate-in fade-in duration-300">
      <div className="glass-panel w-full max-w-md rounded-3xl p-6 sm:p-7 border border-red-500/40 shadow-2xl shadow-red-500/20 flex flex-col items-center text-center gap-5">
        {/* Crash Header */}
        <div className="flex flex-col items-center gap-1">
          <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 mb-1 animate-bounce">
            <Flame className="w-8 h-8" />
          </div>
          <h2 className="font-['Chakra_Petch'] text-4xl sm:text-5xl font-black text-red-500 text-glow-red uppercase tracking-tight">
            CRASHED!
          </h2>
          <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">
            VEHICLE COLLISION DETECTED
          </p>
        </div>

        {/* New Record Banner if applicable */}
        {stats.isNewRecord && (
          <div className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 text-slate-950 font-['Chakra_Petch'] text-sm font-black tracking-wider uppercase shadow-lg animate-pulse flex items-center justify-center gap-2">
            <Trophy className="w-4 h-4 fill-slate-950" />
            NEW ALL-TIME RECORD SET!
          </div>
        )}

        {/* Key Performance Stats Grid */}
        <div className="w-full grid grid-cols-2 gap-3 text-left">
          {/* Distance */}
          <div className="glass-panel p-3.5 rounded-2xl border border-slate-800">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              DISTANCE TRAVELLED
            </div>
            <div className="font-['Chakra_Petch'] text-2xl font-black text-white mt-0.5">
              {distKm} <span className="text-xs font-semibold text-amber-400">KM</span>
            </div>
          </div>

          {/* Final Score */}
          <div className="glass-panel p-3.5 rounded-2xl border border-slate-800">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              FINAL SCORE
            </div>
            <div className="font-['Chakra_Petch'] text-2xl font-black text-cyan-400 mt-0.5">
              {stats.score.toLocaleString()}
            </div>
          </div>

          {/* Near Misses */}
          <div className="glass-panel p-3 rounded-xl border border-slate-800/80 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> Near Misses
            </span>
            <span className="font-['Chakra_Petch'] text-base font-bold text-amber-300">
              {stats.nearMisses}
            </span>
          </div>

          {/* Top Speed */}
          <div className="glass-panel p-3 rounded-xl border border-slate-800/80 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-indigo-400" /> Top Speed
            </span>
            <span className="font-['Chakra_Petch'] text-base font-bold text-slate-200">
              {stats.topSpeedReachedKmh} KM/H
            </span>
          </div>
        </div>

        {/* All-time Best Badge */}
        <div className="w-full glass-panel rounded-xl px-4 py-2 flex items-center justify-between text-xs font-bold border border-slate-800">
          <span className="text-slate-400 uppercase flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-amber-400" /> ALL-TIME BEST
          </span>
          <span className="font-['Chakra_Petch'] text-sm text-amber-400">
            {bestKm} KM
          </span>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-2.5 pt-1">
          <button
            id="gameover-btn-restart"
            onClick={() => handleAction(onRestart)}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-['Chakra_Petch'] text-xl font-black tracking-wider uppercase shadow-xl active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            TRY AGAIN (R)
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="gameover-btn-garage"
              onClick={() => handleAction(onGarage)}
              className="glass-panel py-3 rounded-xl hover:bg-slate-800/80 active:scale-95 transition-all text-slate-200 hover:text-white flex items-center justify-center gap-2 cursor-pointer border border-slate-700/50 text-xs font-bold tracking-wider uppercase shadow-md"
            >
              <Car className="w-4 h-4 text-cyan-400" />
              GARAGE
            </button>

            <button
              id="gameover-btn-menu"
              onClick={() => handleAction(onMainMenu)}
              className="glass-panel py-3 rounded-xl hover:bg-slate-800/80 active:scale-95 transition-all text-slate-200 hover:text-white flex items-center justify-center gap-2 cursor-pointer border border-slate-700/50 text-xs font-bold tracking-wider uppercase shadow-md"
            >
              <Home className="w-4 h-4 text-slate-400" />
              MAIN MENU
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
