import React from 'react';
import { X, MousePointer, Volume2, Sparkles, Cpu, ShieldCheck } from 'lucide-react';
import { soundManager } from '../utils/soundEffects';
import { motion } from 'motion/react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      id="info-modal-overlay"
      className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 10 }}
        className="max-w-md w-full bg-neutral-950/95 border border-neutral-800 rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">Game Guide & Features</h3>
            <p className="text-xs text-neutral-400">Cinematic 3D Interactive Experience</p>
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

        {/* Info Content List */}
        <div className="space-y-4 text-xs sm:text-sm text-neutral-300">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-neutral-900/60 border border-neutral-800/80">
            <MousePointer className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-white">3D Board Controls & Parallax</h4>
              <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">
                Move your cursor to smoothly tilt and examine the physical board in real-time 3D. Hovering over empty slots activates holographic placement previews.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-neutral-900/60 border border-neutral-800/80">
            <Cpu className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-white">Minimax Unbeatable AI</h4>
              <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">
                In Hard Mode, the AI calculates all future game branches using the Minimax algorithm with depth weighting, providing a true masterclass challenge.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-neutral-900/60 border border-neutral-800/80">
            <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-white">Physics & Dynamic Lighting</h4>
              <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">
                Placed pieces drop from above with realistic gravity and bounce settling. Dynamic studio lights cast soft shadows and specular highlights.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-neutral-900/60 border border-neutral-800/80">
            <Volume2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-white">Synthesized Web Audio</h4>
              <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">
                Equipped with custom real-time synthesized harmonic chimes for piece placements, hover ticks, and victory fanfare without any external audio downloads.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-neutral-800">
          <button
            onClick={() => {
              soundManager.playButtonClick();
              onClose();
            }}
            className="w-full py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs uppercase tracking-wider transition-all"
          >
            Got It
          </button>
        </div>
      </motion.div>
    </div>
  );
};
