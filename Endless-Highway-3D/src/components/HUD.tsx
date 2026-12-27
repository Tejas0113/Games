import React from 'react';
import { Camera, Volume2, VolumeX, Pause, Zap, Award, Gauge } from 'lucide-react';
import { GameStats, CameraMode, ToastMessage, BiomeType } from '../game/types';

interface HUDProps {
  stats: GameStats;
  cameraMode: CameraMode;
  currentBiome: BiomeType;
  toasts: ToastMessage[];
  soundEnabled: boolean;
  showFps: boolean;
  fps: number;
  onToggleCamera: () => void;
  onToggleSound: () => void;
  onPause: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  stats,
  cameraMode,
  currentBiome,
  toasts,
  soundEnabled,
  showFps,
  fps,
  onToggleCamera,
  onToggleSound,
  onPause,
}) => {
  const distKm = (stats.distanceMeters / 1000).toFixed(2);
  const bestKm = (stats.bestDistanceMeters / 1000).toFixed(2);

  // Speed calculation for visual gauge (0 to 280)
  const maxGaugeSpeed = 280;
  const speedNormalized = Math.min(1, stats.speedKmh / maxGaugeSpeed);
  const rpmPercent = Math.min(100, Math.round(((stats.speedKmh % 45) / 45) * 100));
  const currentGear = Math.min(6, Math.floor(stats.speedKmh / 45) + 1);

  const getBiomeLabel = (biome: BiomeType) => {
    switch (biome) {
      case 'COUNTRYSIDE':
        return 'PACIFIC VALLEY';
      case 'SUNSET_MOUNTAIN':
        return 'SUNSET PASS';
      case 'DESERT':
        return 'CANYON RUN';
      case 'CYBER_CITY':
        return 'NEO METRO';
      default:
        return 'HIGHWAY 101';
    }
  };

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 sm:p-6 select-none">
      {/* Top Bar: Distance & Best & Sector */}
      <div className="flex items-start justify-between">
        {/* Distance & Score Counter */}
        <div className="flex flex-col gap-2">
          <div className="glass-panel rounded-xl px-4 py-2.5 shadow-lg border border-slate-700/50">
            <div className="text-[11px] font-bold tracking-widest text-slate-400 uppercase">
              DISTANCE
            </div>
            <div className="flex items-baseline gap-1.5 font-['Chakra_Petch']">
              <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow">
                {distKm}
              </span>
              <span className="text-sm sm:text-base font-bold text-amber-400">KM</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="glass-panel rounded-lg px-3 py-1.5 flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 uppercase">SCORE</span>
              <span className="font-['Chakra_Petch'] text-lg font-bold text-cyan-400">
                {stats.score.toLocaleString()}
              </span>
            </div>

            {stats.combo > 1 && (
              <div className="rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 px-3 py-1 text-xs font-black text-slate-950 shadow-lg animate-pulse flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 fill-current" />
                {stats.combo}X COMBO
              </div>
            )}
          </div>
        </div>

        {/* Center: Sector Banner */}
        <div className="hidden md:flex flex-col items-center">
          <div className="glass-panel px-4 py-1.5 rounded-full border border-slate-700/60 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
              {getBiomeLabel(currentBiome)}
            </span>
          </div>
        </div>

        {/* Top Right: Best Record & Quick Controls */}
        <div className="flex flex-col items-end gap-3 pointer-events-auto">
          <div className="glass-panel rounded-xl px-4 py-2 text-right border border-slate-700/50">
            <div className="flex items-center justify-end gap-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              BEST RECORD
            </div>
            <div className="font-['Chakra_Petch'] text-xl sm:text-2xl font-extrabold text-amber-400">
              {bestKm} <span className="text-xs font-semibold text-slate-400">KM</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {showFps && (
              <div className="glass-panel px-2.5 py-1 rounded-lg text-xs font-mono font-bold text-emerald-400">
                {fps} FPS
              </div>
            )}

            <button
              id="hud-btn-camera"
              onClick={onToggleCamera}
              className="glass-panel p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 active:scale-95 transition-all cursor-pointer shadow-md"
              title="Switch Camera (C)"
            >
              <Camera className="w-5 h-5" />
            </button>

            <button
              id="hud-btn-sound"
              onClick={onToggleSound}
              className="glass-panel p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 active:scale-95 transition-all cursor-pointer shadow-md"
              title="Toggle Sound"
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-red-400" />}
            </button>

            <button
              id="hud-btn-pause"
              onClick={onPause}
              className="glass-panel p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 active:scale-95 transition-all cursor-pointer shadow-md"
              title="Pause Game (P / ESC)"
            >
              <Pause className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Floating Near-Miss & Combo Toasts */}
      <div className="flex flex-col items-center justify-center gap-2 pointer-events-none my-auto">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="glass-panel-amber rounded-xl px-5 py-2.5 border-2 border-amber-400/80 shadow-2xl shadow-amber-500/20 animate-bounce flex flex-col items-center"
          >
            <div className="font-['Chakra_Petch'] text-xl sm:text-2xl font-black text-amber-300 tracking-wider">
              {toast.text}
            </div>
            {toast.subtext && (
              <div className="text-xs font-bold text-amber-100 tracking-wide">
                {toast.subtext}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Bottom Controls / Speedometer Bar */}
      <div className="flex items-end justify-between">
        {/* Left: Quick Controls Reminder */}
        <div className="hidden sm:flex flex-col gap-1 text-[11px] font-semibold text-slate-400 glass-panel px-3 py-2 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 font-mono">W / ↑</span>
            <span>ACCELERATE</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 font-mono">A / D / MOUSE</span>
            <span>STEER</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 font-mono">SPACE</span>
            <span>BRAKE</span>
          </div>
        </div>

        {/* Right: Circular / Digital Speedometer */}
        <div className="glass-panel rounded-2xl p-4 sm:p-5 shadow-2xl border border-slate-700/60 flex items-center gap-4 ml-auto">
          {/* Circular Speed Gauge Arc */}
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Background track circle */}
              <circle
                cx="50"
                cy="50"
                r="40"
                className="stroke-slate-800"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray="251.2"
                strokeDashoffset="62.8"
              />
              {/* Active speed arc */}
              <circle
                cx="50"
                cy="50"
                r="40"
                className={stats.speedKmh > 200 ? 'stroke-red-500' : 'stroke-cyan-400'}
                strokeWidth="8"
                strokeLinecap="round"
                fill="transparent"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - speedNormalized * 188.4}
                style={{ transition: 'stroke-dashoffset 0.08s ease-out' }}
              />
            </svg>

            {/* Gear in center */}
            <div className="absolute flex flex-col items-center">
              <span className="text-[10px] font-bold text-slate-500 tracking-tighter">GEAR</span>
              <span className="font-['Chakra_Petch'] text-lg sm:text-xl font-black text-amber-400">
                {stats.speedKmh === 0 ? 'N' : currentGear}
              </span>
            </div>
          </div>

          {/* Digital Readout */}
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1 font-['Chakra_Petch']">
              <span
                className={`text-4xl sm:text-5xl font-black tracking-tight drop-shadow-md ${
                  stats.speedKmh > 200 ? 'text-red-400 text-glow-red' : 'text-white'
                }`}
              >
                {stats.speedKmh}
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-400">KM/H</span>
            </div>

            {/* RPM visual mini-bar */}
            <div className="w-24 sm:w-28 bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-red-500 transition-all duration-75"
                style={{ width: `${rpmPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
