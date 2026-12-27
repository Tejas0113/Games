import React from 'react';
import { X, HelpCircle, Zap, ShieldAlert, Award } from 'lucide-react';
import { audioManager } from '../game/audio';

interface HowToPlayModalProps {
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none">
      <div className="glass-panel w-full max-w-lg rounded-3xl p-6 border border-slate-700/80 shadow-2xl flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-emerald-400" />
            <h2 className="font-['Chakra_Petch'] text-2xl font-black text-white uppercase tracking-tight">
              HOW TO PLAY
            </h2>
          </div>
          <button
            id="howtoplay-btn-close"
            onClick={() => {
              audioManager.playClick();
              onClose();
            }}
            className="glass-panel p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Instructions Body */}
        <div className="flex flex-col gap-4 max-h-[70vh] overflow-y-auto pr-1 text-slate-300 text-xs">
          {/* Mission */}
          <div className="glass-panel-amber p-4 rounded-2xl border border-amber-500/30 flex items-start gap-3">
            <Zap className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-['Chakra_Petch'] text-base font-bold text-amber-300 uppercase">
                THE OBJECTIVE
              </div>
              <p className="text-amber-100/90 text-xs mt-1 leading-relaxed">
                Drive as far as possible along the infinite multi-lane highway. Overtake traffic, execute near-misses for massive point multipliers, and avoid collisions!
              </p>
            </div>
          </div>

          {/* Keyboard Controls Grid */}
          <div className="flex flex-col gap-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              KEYBOARD & MOUSE CONTROLS
            </div>
            <div className="grid grid-cols-2 gap-2 font-semibold">
              <div className="glass-panel p-3 rounded-xl flex items-center justify-between">
                <span>ACCELERATE</span>
                <span className="font-mono bg-slate-800 px-2 py-1 rounded text-cyan-400 font-bold">W / ↑</span>
              </div>
              <div className="glass-panel p-3 rounded-xl flex items-center justify-between">
                <span>BRAKE / REVERSE</span>
                <span className="font-mono bg-slate-800 px-2 py-1 rounded text-cyan-400 font-bold">S / ↓</span>
              </div>
              <div className="glass-panel p-3 rounded-xl flex items-center justify-between">
                <span>STEER LEFT / RIGHT</span>
                <span className="font-mono bg-slate-800 px-2 py-1 rounded text-cyan-400 font-bold">A / D or ← / →</span>
              </div>
              <div className="glass-panel p-3 rounded-xl flex items-center justify-between">
                <span>HANDBRAKE</span>
                <span className="font-mono bg-slate-800 px-2 py-1 rounded text-cyan-400 font-bold">SPACE</span>
              </div>
              <div className="glass-panel p-3 rounded-xl flex items-center justify-between">
                <span>MOUSE STEERING</span>
                <span className="font-mono bg-slate-800 px-2 py-1 rounded text-amber-400 font-bold">MOVE CURSOR</span>
              </div>
              <div className="glass-panel p-3 rounded-xl flex items-center justify-between">
                <span>SWITCH CAMERA</span>
                <span className="font-mono bg-slate-800 px-2 py-1 rounded text-emerald-400 font-bold">C</span>
              </div>
              <div className="glass-panel p-3 rounded-xl flex items-center justify-between">
                <span>PAUSE GAME</span>
                <span className="font-mono bg-slate-800 px-2 py-1 rounded text-indigo-400 font-bold">P / ESC</span>
              </div>
              <div className="glass-panel p-3 rounded-xl flex items-center justify-between">
                <span>QUICK RESTART</span>
                <span className="font-mono bg-slate-800 px-2 py-1 rounded text-red-400 font-bold">R</span>
              </div>
            </div>
          </div>

          {/* Pro Tips */}
          <div className="flex flex-col gap-2 pt-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              PRO DRIVER SCORING TIPS
            </div>
            <div className="space-y-2">
              <div className="glass-panel p-3 rounded-xl flex items-start gap-2.5">
                <Award className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Near Miss Bonuses:</strong> Graze past traffic cars at high speed with less than 1.2 meters clearance to trigger +150 bonus points and combo streaks up to 10X!
                </span>
              </div>

              <div className="glass-panel p-3 rounded-xl flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Speed Multipliers:</strong> Maintaining speeds above 180 km/h earns 1.5x continuous distance score rewards.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Got It Button */}
        <button
          id="howtoplay-btn-gotit"
          onClick={() => {
            audioManager.playClick();
            onClose();
          }}
          className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-['Chakra_Petch'] text-base font-black tracking-wider uppercase shadow-xl active:scale-98 transition-all cursor-pointer"
        >
          LET&apos;S DRIVE
        </button>
      </div>
    </div>
  );
};
