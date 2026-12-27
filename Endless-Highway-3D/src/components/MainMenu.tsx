import React from 'react';
import { Play, Car, Settings, HelpCircle, Trophy, Zap, Volume2, VolumeX } from 'lucide-react';
import { GameStats } from '../game/types';
import { audioManager } from '../game/audio';

interface MainMenuProps {
  stats: GameStats;
  selectedCarName: string;
  soundEnabled: boolean;
  onPlay: () => void;
  onOpenGarage: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onToggleSound: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  stats,
  selectedCarName,
  soundEnabled,
  onPlay,
  onOpenGarage,
  onOpenSettings,
  onOpenHowToPlay,
  onToggleSound,
}) => {
  const bestKm = (stats.bestDistanceMeters / 1000).toFixed(2);

  const handleAction = (cb: () => void) => {
    audioManager.playClick();
    cb();
  };

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-between p-6 sm:p-10 pointer-events-none select-none">
      {/* Top Header */}
      <div className="w-full max-w-5xl flex items-center justify-between pointer-events-auto">
        <div className="flex items-center gap-2 glass-panel px-4 py-2 rounded-xl">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-bold tracking-widest text-slate-300 uppercase">
            3D ARCADE ENGINE V2.0
          </span>
        </div>

        <button
          id="menu-btn-sound"
          onClick={() => handleAction(onToggleSound)}
          className="glass-panel p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 active:scale-95 transition-all cursor-pointer shadow-lg"
          title="Toggle Sound"
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-red-400" />}
        </button>
      </div>

      {/* Center Main Panel */}
      <div className="w-full max-w-md flex flex-col items-center text-center gap-6 pointer-events-auto">
        {/* Title & Tagline */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold tracking-[0.3em] text-amber-400 uppercase bg-amber-950/60 border border-amber-500/30 px-3.5 py-1 rounded-full">
            <Zap className="w-3.5 h-3.5 fill-amber-400" />
            HIGH SPEED PURSUIT
          </div>
          <h1 className="font-['Chakra_Petch'] text-4xl sm:text-5xl font-black tracking-tight text-white uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
            ENDLESS HIGHWAY <span className="text-cyan-400">3D</span>
          </h1>
          <p className="text-sm font-semibold tracking-wider text-slate-300">
            &ldquo;How Far Can You Drive?&rdquo;
          </p>
        </div>

        {/* Selected Car Badge */}
        <div className="glass-panel w-full rounded-2xl p-4 border border-slate-700/60 shadow-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Car className="w-6 h-6" />
            </div>
            <div className="text-left">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SELECTED CHASSIS</div>
              <div className="font-['Chakra_Petch'] text-base font-bold text-white">{selectedCarName}</div>
            </div>
          </div>
          <button
            id="menu-btn-quick-garage"
            onClick={() => handleAction(onOpenGarage)}
            className="text-xs font-bold text-amber-400 hover:text-amber-300 underline underline-offset-4 cursor-pointer"
          >
            CHANGE
          </button>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-3">
          <button
            id="menu-btn-play"
            onClick={() => handleAction(onPlay)}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-['Chakra_Petch'] text-2xl font-black tracking-wider uppercase shadow-2xl shadow-orange-500/30 active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-3 border-t border-amber-200/50"
          >
            <Play className="w-6 h-6 fill-slate-950" />
            START ENGINE
          </button>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              id="menu-btn-garage"
              onClick={() => handleAction(onOpenGarage)}
              className="glass-panel py-3 rounded-xl hover:bg-slate-800/80 active:scale-95 transition-all text-slate-200 hover:text-white flex flex-col items-center gap-1.5 cursor-pointer border border-slate-700/50 text-xs font-bold tracking-wider uppercase shadow-md"
            >
              <Car className="w-5 h-5 text-cyan-400" />
              GARAGE
            </button>

            <button
              id="menu-btn-settings"
              onClick={() => handleAction(onOpenSettings)}
              className="glass-panel py-3 rounded-xl hover:bg-slate-800/80 active:scale-95 transition-all text-slate-200 hover:text-white flex flex-col items-center gap-1.5 cursor-pointer border border-slate-700/50 text-xs font-bold tracking-wider uppercase shadow-md"
            >
              <Settings className="w-5 h-5 text-amber-400" />
              SETTINGS
            </button>

            <button
              id="menu-btn-how-to-play"
              onClick={() => handleAction(onOpenHowToPlay)}
              className="glass-panel py-3 rounded-xl hover:bg-slate-800/80 active:scale-95 transition-all text-slate-200 hover:text-white flex flex-col items-center gap-1.5 cursor-pointer border border-slate-700/50 text-xs font-bold tracking-wider uppercase shadow-md"
            >
              <HelpCircle className="w-5 h-5 text-emerald-400" />
              HOW TO PLAY
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Best Record Footer */}
      <div className="w-full max-w-md glass-panel rounded-xl px-5 py-3 border border-slate-700/50 flex items-center justify-between pointer-events-auto">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">ALL-TIME BEST</span>
        </div>
        <div className="font-['Chakra_Petch'] text-lg font-black text-amber-400">
          {bestKm} <span className="text-xs font-normal text-slate-400">KM</span>
        </div>
      </div>
    </div>
  );
};
