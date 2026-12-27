import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Gauge, Zap, Compass, Shield, ArrowLeft, Check, Lock } from 'lucide-react';
import { CARS_CATALOG } from '../game/carsData';
import { audioManager } from '../game/audio';

interface GarageProps {
  selectedCarId: string;
  selectedColor: string;
  bestDistanceMeters: number;
  onSelectCar: (carId: string, color: string) => void;
  onBack: () => void;
  onStartDrive: () => void;
}

export const Garage: React.FC<GarageProps> = ({
  selectedCarId,
  selectedColor,
  bestDistanceMeters,
  onSelectCar,
  onBack,
  onStartDrive,
}) => {
  const initialIndex = CARS_CATALOG.findIndex((c) => c.id === selectedCarId);
  const [currentIndex, setCurrentIndex] = useState(initialIndex >= 0 ? initialIndex : 0);
  const [activeColor, setActiveColor] = useState(selectedColor);

  const currentCar = CARS_CATALOG[currentIndex];
  const bestKm = bestDistanceMeters / 1000;
  const isUnlocked = !currentCar.unlockDistanceKm || bestKm >= currentCar.unlockDistanceKm;

  const handlePrev = () => {
    audioManager.playClick();
    const nextIdx = (currentIndex - 1 + CARS_CATALOG.length) % CARS_CATALOG.length;
    setCurrentIndex(nextIdx);
    const newCar = CARS_CATALOG[nextIdx];
    setActiveColor(newCar.color);
    onSelectCar(newCar.id, newCar.color);
  };

  const handleNext = () => {
    audioManager.playClick();
    const nextIdx = (currentIndex + 1) % CARS_CATALOG.length;
    setCurrentIndex(nextIdx);
    const newCar = CARS_CATALOG[nextIdx];
    setActiveColor(newCar.color);
    onSelectCar(newCar.id, newCar.color);
  };

  const handleColorPick = (hex: string) => {
    audioManager.playClick();
    setActiveColor(hex);
    onSelectCar(currentCar.id, hex);
  };

  const handleConfirmAndDrive = () => {
    audioManager.playClick();
    onSelectCar(currentCar.id, activeColor);
    onStartDrive();
  };

  return (
    <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-8 pointer-events-none select-none">
      {/* Top Header */}
      <div className="w-full flex items-center justify-between pointer-events-auto">
        <button
          id="garage-btn-back"
          onClick={() => {
            audioManager.playClick();
            onBack();
          }}
          className="glass-panel px-4 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 active:scale-95 transition-all flex items-center gap-2 cursor-pointer border border-slate-700/50 shadow-lg text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          MAIN MENU
        </button>

        <div className="glass-panel px-5 py-2 rounded-xl text-center border border-slate-700/50">
          <div className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">GARAGE SHOWROOM</div>
          <div className="font-['Chakra_Petch'] text-lg font-black text-amber-400">
            CAR {currentIndex + 1} / {CARS_CATALOG.length}
          </div>
        </div>
      </div>

      {/* Center Left/Right Nav Arrows */}
      <div className="w-full flex items-center justify-between px-2 sm:px-6 pointer-events-auto">
        <button
          id="garage-btn-prev"
          onClick={handlePrev}
          className="glass-panel p-4 rounded-2xl text-slate-200 hover:text-white hover:bg-slate-800/90 active:scale-90 transition-all cursor-pointer border border-slate-700/60 shadow-2xl"
          title="Previous Vehicle"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>

        <button
          id="garage-btn-next"
          onClick={handleNext}
          className="glass-panel p-4 rounded-2xl text-slate-200 hover:text-white hover:bg-slate-800/90 active:scale-90 transition-all cursor-pointer border border-slate-700/60 shadow-2xl"
          title="Next Vehicle"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>

      {/* Bottom Car Details Card */}
      <div className="w-full max-w-xl mx-auto glass-panel rounded-3xl p-6 border border-slate-700/70 shadow-2xl pointer-events-auto flex flex-col gap-4">
        {/* Car Name & Category */}
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
              {currentCar.category}
            </div>
            <h2 className="font-['Chakra_Petch'] text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
              {currentCar.name}
            </h2>
          </div>

          {!isUnlocked ? (
            <div className="flex items-center gap-1.5 bg-red-950/70 border border-red-500/40 text-red-300 text-xs font-bold px-3 py-1.5 rounded-xl">
              <Lock className="w-4 h-4 text-red-400" />
              UNLOCKS AT {currentCar.unlockDistanceKm} KM
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold px-3 py-1.5 rounded-xl">
              <Check className="w-4 h-4 text-emerald-400" />
              UNLOCKED
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 leading-relaxed font-normal">
          {currentCar.description}
        </p>

        {/* Performance Spec Bars */}
        <div className="grid grid-cols-2 gap-3 text-xs font-bold text-slate-300">
          <div>
            <div className="flex justify-between mb-1">
              <span className="flex items-center gap-1 text-slate-400">
                <Gauge className="w-3.5 h-3.5 text-cyan-400" /> TOP SPEED
              </span>
              <span className="font-['Chakra_Petch'] text-white">{currentCar.topSpeedKmh} KM/H</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-400 rounded-full"
                style={{ width: `${(currentCar.topSpeedKmh / 280) * 100}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="flex items-center gap-1 text-slate-400">
                <Zap className="w-3.5 h-3.5 text-amber-400" /> ACCELERATION
              </span>
              <span className="font-['Chakra_Petch'] text-white">{Math.round(currentCar.acceleration * 100)}%</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-400 rounded-full"
                style={{ width: `${(currentCar.acceleration / 1.7) * 100}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="flex items-center gap-1 text-slate-400">
                <Compass className="w-3.5 h-3.5 text-emerald-400" /> HANDLING
              </span>
              <span className="font-['Chakra_Petch'] text-white">{Math.round(currentCar.handling * 100)}%</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-400 rounded-full"
                style={{ width: `${(currentCar.handling / 1.5) * 100}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="flex items-center gap-1 text-slate-400">
                <Shield className="w-3.5 h-3.5 text-indigo-400" /> BRAKING
              </span>
              <span className="font-['Chakra_Petch'] text-white">{Math.round(currentCar.braking * 100)}%</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-400 rounded-full"
                style={{ width: `${(currentCar.braking / 1.5) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Color Palette Swatches */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">CUSTOM PAINT:</span>
          <div className="flex items-center gap-2">
            {currentCar.colors.map((c) => (
              <button
                key={c}
                id={`garage-color-${c.replace('#', '')}`}
                onClick={() => handleColorPick(c)}
                className={`w-6 h-6 rounded-full border-2 transition-all cursor-pointer ${
                  activeColor === c ? 'border-white scale-125 shadow-lg' : 'border-slate-700 hover:scale-110'
                }`}
                style={{ backgroundColor: c }}
                title={`Paint ${c}`}
              />
            ))}
          </div>
        </div>

        {/* Action Button */}
        <button
          id="garage-btn-drive"
          onClick={handleConfirmAndDrive}
          disabled={!isUnlocked}
          className={`w-full py-3.5 rounded-2xl font-['Chakra_Petch'] text-lg font-black tracking-wider uppercase shadow-xl active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2 ${
            isUnlocked
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-orange-500/20'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
          }`}
        >
          {isUnlocked ? (
            <>
              <Check className="w-5 h-5" />
              SELECT & DRIVE NOW
            </>
          ) : (
            <>
              <Lock className="w-5 h-5" />
              DRIVE {currentCar.unlockDistanceKm} KM TO UNLOCK
            </>
          )}
        </button>
      </div>
    </div>
  );
};
