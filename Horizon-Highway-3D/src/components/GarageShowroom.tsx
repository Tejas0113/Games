import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Volume2,
  Sparkles,
  Zap,
  Gauge,
  Shield,
  Palette,
  Check,
  ArrowLeft,
  Info
} from 'lucide-react';
import { VehicleConfig, VehicleColor } from '../types';
import { VEHICLES } from '../data/vehicles';
import { soundEngine } from '../audio/soundEngine';

interface GarageShowroomProps {
  selectedVehicle: VehicleConfig;
  selectedColorHex: string;
  onSelectVehicle: (vehicle: VehicleConfig) => void;
  onSelectColor: (colorHex: string) => void;
  onDrive: () => void;
  onBack: () => void;
}

export const GarageShowroom: React.FC<GarageShowroomProps> = ({
  selectedVehicle,
  selectedColorHex,
  onSelectVehicle,
  onSelectColor,
  onDrive,
  onBack,
}) => {
  const currentIndex = VEHICLES.findIndex((v) => v.id === selectedVehicle.id);
  const [activeTab, setActiveTab] = useState<'specs' | 'colors' | 'features'>('specs');

  const handlePrevVehicle = () => {
    const prevIdx = (currentIndex - 1 + VEHICLES.length) % VEHICLES.length;
    const nextVeh = VEHICLES[prevIdx];
    onSelectVehicle(nextVeh);
    onSelectColor(nextVeh.defaultColor);
  };

  const handleNextVehicle = () => {
    const nextIdx = (currentIndex + 1) % VEHICLES.length;
    const nextVeh = VEHICLES[nextIdx];
    onSelectVehicle(nextVeh);
    onSelectColor(nextVeh.defaultColor);
  };

  const handleTestHorn = () => {
    soundEngine.playHorn(selectedVehicle.id);
  };

  return (
    <div className="absolute inset-0 flex flex-col justify-between p-4 md:p-8 z-20 pointer-events-none select-none text-white font-sans">
      {/* Background Ambient Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-10 right-20 w-64 h-64 bg-orange-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[140px]" />
      </div>

      {/* Top Bar Navigation */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex items-center justify-between pointer-events-auto"
      >
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white font-bold text-xs uppercase tracking-widest border border-white/20 backdrop-blur-md transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Menu</span>
        </button>

        <div className="flex items-center gap-3 bg-white/5 backdrop-blur-md px-5 py-2 rounded-full border border-white/10">
          <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
          <span className="text-[11px] text-zinc-300 font-medium tracking-widest uppercase">
            3D Showroom • {currentIndex + 1} of {VEHICLES.length}
          </span>
        </div>

        <button
          onClick={onDrive}
          className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-black hover:bg-zinc-200 font-bold text-xs uppercase tracking-widest shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Drive Now</span>
        </button>
      </motion.div>

      {/* Vehicle Quick Switch Carousel Arrows (Left / Right Screen Edges) */}
      <div className="relative z-10 flex items-center justify-between w-full pointer-events-none px-2 md:px-6">
        <button
          onClick={handlePrevVehicle}
          className="pointer-events-auto p-4 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 backdrop-blur-md transition-all hover:scale-110 active:scale-90 shadow-2xl"
          title="Previous Vehicle"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          onClick={handleNextVehicle}
          className="pointer-events-auto p-4 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 backdrop-blur-md transition-all hover:scale-110 active:scale-90 shadow-2xl"
          title="Next Vehicle"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Bottom Vehicle Info & Customizer Panel */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-4xl mx-auto pointer-events-auto bg-gradient-to-b from-zinc-900/90 to-black/90 backdrop-blur-2xl p-6 md:p-7 rounded-3xl border border-white/10 shadow-2xl space-y-5"
      >
        {/* Header & Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-[10px] font-bold uppercase tracking-widest border border-orange-500/30">
                {selectedVehicle.category}
              </span>
              <span className="text-xs text-zinc-400">{selectedVehicle.tagline}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1 tracking-tight">
              {selectedVehicle.name}
            </h2>
          </div>

          {/* Tab selector */}
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-full border border-white/10">
            <button
              onClick={() => setActiveTab('specs')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${
                activeTab === 'specs' ? 'bg-white text-black shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Performance
            </button>
            <button
              onClick={() => setActiveTab('colors')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${
                activeTab === 'colors' ? 'bg-white text-black shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Paint Finish
            </button>
            <button
              onClick={() => setActiveTab('features')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${
                activeTab === 'features' ? 'bg-white text-black shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Features
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'specs' && (
            <motion.div
              key="specs"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-4"
            >
              {/* Top Speed */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-zinc-400 font-semibold uppercase tracking-wider">
                  <span>Top Speed</span>
                  <Gauge className="w-3.5 h-3.5 text-orange-400" />
                </div>
                <div className="text-2xl md:text-3xl font-light tracking-tight text-white font-mono">
                  {selectedVehicle.topSpeed} <span className="text-xs font-normal text-zinc-400">KM/H</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-400 to-amber-500 rounded-full"
                    style={{ width: `${(selectedVehicle.topSpeed / 350) * 100}%` }}
                  />
                </div>
              </div>

              {/* Acceleration */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-zinc-400 font-semibold uppercase tracking-wider">
                  <span>0-100 KM/H</span>
                  <Zap className="w-3.5 h-3.5 text-orange-400" />
                </div>
                <div className="text-2xl md:text-3xl font-light tracking-tight text-white font-mono">
                  {selectedVehicle.acceleration}s
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-400 to-rose-500 rounded-full"
                    style={{ width: `${Math.max(10, (1 - selectedVehicle.acceleration / 8) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Handling */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-zinc-400 font-semibold uppercase tracking-wider">
                  <span>Handling</span>
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-2xl md:text-3xl font-light tracking-tight text-white font-mono">
                  {selectedVehicle.handling} <span className="text-xs font-normal text-zinc-400">/ 10</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
                    style={{ width: `${(selectedVehicle.handling / 10) * 100}%` }}
                  />
                </div>
              </div>

              {/* Mass */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-zinc-400 font-semibold uppercase tracking-wider">
                  <span>Curb Mass</span>
                  <Shield className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <div className="text-2xl md:text-3xl font-light tracking-tight text-white font-mono">
                  {selectedVehicle.mass.toLocaleString()} <span className="text-xs font-normal text-zinc-400">KG</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full"
                    style={{ width: `${Math.min(100, (selectedVehicle.mass / 15000) * 100)}%` }}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'colors' && (
            <motion.div
              key="colors"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex flex-wrap items-center gap-3"
            >
              {selectedVehicle.availableColors.map((color) => {
                const isSelected = selectedColorHex.toLowerCase() === color.hex.toLowerCase();
                return (
                  <button
                    key={color.name}
                    onClick={() => onSelectColor(color.hex)}
                    className={`flex items-center gap-3 p-2.5 pr-4 rounded-full border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white/20 border-white text-white shadow-lg'
                        : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div
                      className="w-6 h-6 rounded-full shadow-inner border border-white/20 flex items-center justify-center"
                      style={{ backgroundColor: color.hex }}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 text-white drop-shadow-md" />}
                    </div>
                    <span className="text-xs font-medium uppercase tracking-wider">{color.name}</span>
                  </button>
                );
              })}
            </motion.div>
          )}

          {activeTab === 'features' && (
            <motion.div
              key="features"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-3"
            >
              <p className="text-xs md:text-sm text-zinc-300 leading-relaxed">
                {selectedVehicle.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedVehicle.features.map((feat) => (
                  <span
                    key={feat}
                    className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-zinc-200"
                  >
                    • {feat}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Vehicle Selection Quick Bar & Horn Test */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-white/10">
          {/* Miniature vehicle icons scroll list */}
          <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 scrollbar-none">
            {VEHICLES.map((veh) => (
              <button
                key={veh.id}
                onClick={() => {
                  onSelectVehicle(veh);
                  onSelectColor(veh.defaultColor);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap uppercase tracking-wider cursor-pointer ${
                  veh.id === selectedVehicle.id
                    ? 'bg-white text-black shadow-md'
                    : 'bg-white/5 hover:bg-white/15 text-zinc-400 hover:text-white'
                }`}
              >
                {veh.category}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={handleTestHorn}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/15 text-zinc-200 text-xs font-bold uppercase tracking-wider border border-white/10 transition-colors cursor-pointer"
              title="Test Acoustic Horn"
            >
              <Volume2 className="w-4 h-4 text-orange-400" />
              <span>Test Horn</span>
            </button>

            <button
              onClick={onDrive}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-white text-black hover:bg-zinc-200 text-xs font-bold uppercase tracking-widest shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Select & Drive</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
