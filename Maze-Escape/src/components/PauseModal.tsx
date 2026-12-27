import React from 'react';
import { Play, RotateCcw, Volume2, VolumeX, Grid, HelpCircle } from 'lucide-react';
import { sound } from '../utils/audio';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onChangeSize: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onChangeSize,
  isMuted,
  onToggleMute,
}) => {
  return (
    <div
      id="pause-modal-overlay"
      className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md select-none"
    >
      <div className="w-full max-w-sm p-6 rounded-3xl bg-slate-900/95 border border-cyan-500/30 shadow-2xl text-center flex flex-col items-center">
        {/* Title */}
        <h2 className="text-2xl font-bold tracking-widest text-cyan-300 font-mono mb-6 uppercase">
          GAME PAUSED
        </h2>

        {/* Buttons Stack */}
        <div className="w-full flex flex-col gap-3">
          {/* Resume */}
          <button
            id="pause-resume-button"
            onClick={() => {
              sound.playUiClick();
              onResume();
            }}
            onMouseEnter={() => sound.playUiHover()}
            className="w-full py-3.5 px-5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-bold text-sm tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(34,211,238,0.3)] active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>RESUME</span>
          </button>

          {/* Restart */}
          <button
            id="pause-restart-button"
            onClick={() => {
              sound.playUiClick();
              onRestart();
            }}
            onMouseEnter={() => sound.playUiHover()}
            className="w-full py-3 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono font-semibold text-sm tracking-wider uppercase transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            <span>RESTART MAZE</span>
          </button>

          {/* Change Size */}
          <button
            id="pause-change-size-button"
            onClick={() => {
              sound.playUiClick();
              onChangeSize();
            }}
            onMouseEnter={() => sound.playUiHover()}
            className="w-full py-3 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono font-semibold text-sm tracking-wider uppercase transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Grid className="w-4 h-4 text-sky-400" />
            <span>CHANGE MAZE SIZE</span>
          </button>

          {/* Sound Toggle */}
          <button
            id="pause-sound-button"
            onClick={() => {
              onToggleMute();
            }}
            className="w-full py-3 px-5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-sm tracking-wider uppercase transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-rose-400" />
                <span className="text-rose-400">AUDIO: MUTED</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <span className="text-cyan-300">AUDIO: ACTIVE</span>
              </>
            )}
          </button>
        </div>

        {/* Controls hint */}
        <div className="mt-6 pt-4 border-t border-slate-800 w-full flex items-center justify-center gap-1.5 text-xs font-mono text-slate-400">
          <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
          <span>WASD / Arrows to navigate</span>
        </div>
      </div>
    </div>
  );
};
