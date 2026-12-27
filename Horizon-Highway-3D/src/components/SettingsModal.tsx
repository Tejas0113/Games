import React from 'react';
import { motion } from 'motion/react';
import { X, Volume2, VolumeX, Eye, Gauge, Keyboard, Sparkles } from 'lucide-react';
import { AudioSettings, GameSettings } from '../types';
import { soundEngine } from '../audio/soundEngine';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  audioSettings: AudioSettings;
  onUpdateAudio: (settings: Partial<AudioSettings>) => void;
  gameSettings: GameSettings;
  onUpdateGameSettings: (settings: Partial<GameSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  audioSettings,
  onUpdateAudio,
  gameSettings,
  onUpdateGameSettings,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-zinc-950 border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl text-white space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 text-orange-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold tracking-tight uppercase tracking-wider">
                Atmosphere & Audio
              </h2>
              <p className="text-xs text-zinc-400">Personalize your relaxing driving environment</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Audio Sliders */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-orange-400" /> Soundscape Balance
          </h3>

          {/* Master Volume */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-300">
              <span>Master Volume</span>
              <span className="font-mono text-zinc-400">{Math.round(audioSettings.masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audioSettings.masterVolume}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onUpdateAudio({ masterVolume: val });
                soundEngine.updateSettings({ masterVolume: val });
              }}
              className="w-full accent-white cursor-pointer"
            />
          </div>

          {/* Engine Sound */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-300">
              <span>Engine Acoustics</span>
              <span className="font-mono text-zinc-400">{Math.round(audioSettings.engineVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audioSettings.engineVolume}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onUpdateAudio({ engineVolume: val });
                soundEngine.updateSettings({ engineVolume: val });
              }}
              className="w-full accent-white cursor-pointer"
            />
          </div>

          {/* Nature & Ambience */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-300">
              <span>Nature Ambience (Birds / Rain / Wind)</span>
              <span className="font-mono text-zinc-400">{Math.round(audioSettings.ambienceVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audioSettings.ambienceVolume}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onUpdateAudio({ ambienceVolume: val });
                soundEngine.updateSettings({ ambienceVolume: val });
              }}
              className="w-full accent-white cursor-pointer"
            />
          </div>

          {/* Ambient FM Radio */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-300">
              <span>FM Synthwave / Lo-Fi Radio</span>
              <span className="font-mono text-zinc-400">{Math.round(audioSettings.radioVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audioSettings.radioVolume}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onUpdateAudio({ radioVolume: val });
                soundEngine.updateSettings({ radioVolume: val });
              }}
              className="w-full accent-white cursor-pointer"
            />
          </div>
        </div>

        {/* Controls Reference */}
        <div className="pt-2 border-t border-white/10 space-y-3">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-orange-400" /> Keyboard Shortcuts
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white/5 flex justify-between items-center border border-white/5">
              <span className="text-zinc-400">Drive / Gas</span>
              <span className="font-mono text-zinc-200 uppercase font-semibold">W / ↑</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 flex justify-between items-center border border-white/5">
              <span className="text-zinc-400">Brake / Reverse</span>
              <span className="font-mono text-zinc-200 uppercase font-semibold">S / ↓</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 flex justify-between items-center border border-white/5">
              <span className="text-zinc-400">Steer</span>
              <span className="font-mono text-zinc-200 uppercase font-semibold">A / D</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 flex justify-between items-center border border-white/5">
              <span className="text-zinc-400">Handbrake</span>
              <span className="font-mono text-zinc-200 uppercase font-semibold">Space</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 flex justify-between items-center border border-white/5">
              <span className="text-zinc-400">Switch Camera</span>
              <span className="font-mono text-zinc-200 uppercase font-semibold">C</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 flex justify-between items-center border border-white/5">
              <span className="text-zinc-400">Sound Horn</span>
              <span className="font-mono text-zinc-200 uppercase font-semibold">H</span>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full py-3.5 rounded-full bg-white hover:bg-zinc-200 text-black font-bold text-xs uppercase tracking-widest transition-all cursor-pointer shadow-lg active:scale-95"
          >
            Save & Continue
          </button>
        </div>
      </motion.div>
    </div>
  );
};
