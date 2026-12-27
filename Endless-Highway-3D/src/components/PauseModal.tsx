import React from 'react';
import { Play, RotateCcw, Settings, Home, Pause } from 'lucide-react';
import { audioManager } from '../game/audio';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onMainMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onOpenSettings,
  onMainMenu,
}) => {
  const handleAction = (cb: () => void) => {
    audioManager.playClick();
    cb();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-sm rounded-3xl p-6 border border-slate-700/80 shadow-2xl flex flex-col items-center text-center gap-5">
        <div className="flex flex-col items-center gap-1.5">
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mb-1">
            <Pause className="w-8 h-8" />
          </div>
          <h2 className="font-['Chakra_Petch'] text-3xl font-black text-white uppercase tracking-tight">
            GAME PAUSED
          </h2>
          <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">
            PRESS P / ESC TO RESUME
          </p>
        </div>

        <div className="w-full flex flex-col gap-2.5">
          <button
            id="pause-btn-resume"
            onClick={() => handleAction(onResume)}
            className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-['Chakra_Petch'] text-lg font-black tracking-wider uppercase shadow-xl active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            RESUME
          </button>

          <button
            id="pause-btn-restart"
            onClick={() => handleAction(onRestart)}
            className="glass-panel w-full py-3 rounded-xl hover:bg-slate-800/80 active:scale-95 transition-all text-slate-200 hover:text-white flex items-center justify-center gap-2 cursor-pointer border border-slate-700/60 text-xs font-bold tracking-wider uppercase"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            RESTART DRIVE
          </button>

          <button
            id="pause-btn-settings"
            onClick={() => handleAction(onOpenSettings)}
            className="glass-panel w-full py-3 rounded-xl hover:bg-slate-800/80 active:scale-95 transition-all text-slate-200 hover:text-white flex items-center justify-center gap-2 cursor-pointer border border-slate-700/60 text-xs font-bold tracking-wider uppercase"
          >
            <Settings className="w-4 h-4 text-amber-400" />
            SETTINGS
          </button>

          <button
            id="pause-btn-menu"
            onClick={() => handleAction(onMainMenu)}
            className="glass-panel w-full py-3 rounded-xl hover:bg-slate-800/80 active:scale-95 transition-all text-slate-400 hover:text-white flex items-center justify-center gap-2 cursor-pointer border border-slate-800 text-xs font-bold tracking-wider uppercase"
          >
            <Home className="w-4 h-4" />
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
};
