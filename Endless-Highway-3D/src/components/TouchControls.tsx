import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TouchControlsProps {
  onSteerChange: (val: number) => void;
  onGasChange: (pressed: boolean) => void;
  onBrakeChange: (pressed: boolean) => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onSteerChange,
  onGasChange,
  onBrakeChange,
}) => {
  return (
    <div className="absolute inset-x-0 bottom-4 px-4 flex items-end justify-between pointer-events-none sm:hidden select-none z-30">
      {/* Steering Buttons (Left / Right) */}
      <div className="flex items-center gap-2 pointer-events-auto">
        <button
          id="touch-btn-left"
          onTouchStart={() => onSteerChange(-1)}
          onTouchEnd={() => onSteerChange(0)}
          onMouseDown={() => onSteerChange(-1)}
          onMouseUp={() => onSteerChange(0)}
          className="w-16 h-16 rounded-2xl glass-panel-amber border-2 border-amber-500/50 active:bg-amber-500/40 flex items-center justify-center text-amber-300 shadow-xl"
        >
          <ChevronLeft className="w-9 h-9" />
        </button>

        <button
          id="touch-btn-right"
          onTouchStart={() => onSteerChange(1)}
          onTouchEnd={() => onSteerChange(0)}
          onMouseDown={() => onSteerChange(1)}
          onMouseUp={() => onSteerChange(0)}
          className="w-16 h-16 rounded-2xl glass-panel-amber border-2 border-amber-500/50 active:bg-amber-500/40 flex items-center justify-center text-amber-300 shadow-xl"
        >
          <ChevronRight className="w-9 h-9" />
        </button>
      </div>

      {/* Gas & Brake Pedals */}
      <div className="flex items-center gap-2.5 pointer-events-auto">
        <button
          id="touch-btn-brake"
          onTouchStart={() => onBrakeChange(true)}
          onTouchEnd={() => onBrakeChange(false)}
          onMouseDown={() => onBrakeChange(true)}
          onMouseUp={() => onBrakeChange(false)}
          className="w-16 h-16 rounded-2xl bg-red-950/80 border-2 border-red-500/60 active:bg-red-600 flex flex-col items-center justify-center text-red-200 font-['Chakra_Petch'] text-xs font-black shadow-xl"
        >
          BRAKE
        </button>

        <button
          id="touch-btn-gas"
          onTouchStart={() => onGasChange(true)}
          onTouchEnd={() => onGasChange(false)}
          onMouseDown={() => onGasChange(true)}
          onMouseUp={() => onGasChange(false)}
          className="w-18 h-20 rounded-2xl bg-emerald-600/90 border-2 border-emerald-400 active:bg-emerald-500 flex flex-col items-center justify-center text-slate-950 font-['Chakra_Petch'] text-sm font-black shadow-2xl"
        >
          GAS
        </button>
      </div>
    </div>
  );
};
