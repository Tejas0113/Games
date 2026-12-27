import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Sun,
  Moon,
  CloudRain,
  Sparkles,
  Camera,
  Volume2,
  Lightbulb,
  Zap,
  RotateCcw,
  Menu,
  ChevronLeft,
  ChevronRight,
  Shield,
  Radio as RadioIcon,
  Compass,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import {
  VehicleConfig,
  WeatherType,
  CameraView,
  DrivingStats,
  PlayerControls,
} from '../types';
import { RadioPlayer } from './RadioPlayer';
import { soundEngine } from '../audio/soundEngine';

interface GameHUDProps {
  vehicle: VehicleConfig;
  weather: WeatherType;
  cameraView: CameraView;
  stats: DrivingStats;
  controls: PlayerControls;
  onSetControls: (ctrls: Partial<PlayerControls>) => void;
  onSelectWeather: (weather: WeatherType) => void;
  onSelectCamera: (cam: CameraView) => void;
  onOpenMenu: () => void;
  onOpenGarage: () => void;
  radioStation: number;
  onStationChange: (st: number) => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  vehicle,
  weather,
  cameraView,
  stats,
  controls,
  onSetControls,
  onSelectWeather,
  onSelectCamera,
  onOpenMenu,
  onOpenGarage,
  radioStation,
  onStationChange,
}) => {
  const [headlightsOn, setHeadlightsOn] = useState(false);
  const [cruiseActive, setCruiseActive] = useState(false);

  const handleHorn = () => {
    soundEngine.playHorn(vehicle.id);
  };

  const handleToggleLights = () => {
    setHeadlightsOn(!headlightsOn);
    onSetControls({ headlights: !headlightsOn });
  };

  const handleToggleCruise = () => {
    const nextCruise = !cruiseActive;
    setCruiseActive(nextCruise);
    if (nextCruise) {
      onSetControls({ throttle: 0.65 });
    } else {
      onSetControls({ throttle: 0 });
    }
  };

  const cameraOptions: { id: CameraView; label: string }[] = [
    { id: 'chase', label: 'Chase' },
    { id: 'cinematic', label: 'Drone' },
    { id: 'hood', label: 'Bumper' },
    { id: 'cockpit', label: 'Cockpit' },
  ];

  const weatherOptions: { id: WeatherType; label: string; icon: React.ReactNode }[] = [
    { id: 'day', label: 'Day', icon: <Sun className="w-3.5 h-3.5 text-amber-400" /> },
    { id: 'autumn', label: 'Autumn', icon: <Sparkles className="w-3.5 h-3.5 text-orange-400" /> },
    { id: 'rainy', label: 'Rain', icon: <CloudRain className="w-3.5 h-3.5 text-sky-400" /> },
    { id: 'night', label: 'Night', icon: <Moon className="w-3.5 h-3.5 text-indigo-400" /> },
  ];

  // RPM percentage of max 8000
  const rpmPercent = Math.min(100, (stats.rpm / 8000) * 100);

  return (
    <div className="absolute inset-0 flex flex-col justify-between p-4 md:p-6 z-20 pointer-events-none select-none text-white font-sans">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between pointer-events-auto">
        {/* Menu & Vehicle Badge */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenMenu}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 backdrop-blur-xl transition-colors text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>

          <button
            onClick={onOpenGarage}
            className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-black/60 hover:bg-black/80 text-zinc-300 border border-white/15 backdrop-blur-xl transition-colors text-xs font-medium uppercase tracking-wider cursor-pointer"
          >
            <span>{vehicle.name}</span>
          </button>
        </div>

        {/* Dynamic Atmosphere Switcher */}
        <div className="flex items-center bg-black/60 backdrop-blur-xl p-1 rounded-full border border-white/10 gap-1 shadow-2xl">
          {weatherOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => onSelectWeather(opt.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                weather === opt.id
                  ? 'bg-white text-black shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {opt.icon}
              <span className="hidden sm:inline">{opt.label}</span>
            </button>
          ))}
        </div>

        {/* Camera Angle Switcher */}
        <div className="flex items-center bg-black/60 backdrop-blur-xl p-1 rounded-full border border-white/10 gap-1 shadow-2xl">
          <div className="px-2 text-zinc-500">
            <Camera className="w-3.5 h-3.5" />
          </div>
          {cameraOptions.map((cam) => (
            <button
              key={cam.id}
              onClick={() => onSelectCamera(cam.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                cameraView === cam.id
                  ? 'bg-white text-black shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {cam.label}
            </button>
          ))}
        </div>
      </div>

      {/* Floating Scenic Distance & Time Tracker Top-Center */}
      <div className="self-center flex items-center gap-3 bg-black/60 backdrop-blur-xl px-5 py-2 rounded-full border border-white/10 text-white text-xs font-medium pointer-events-auto shadow-2xl">
        <div className="flex items-center gap-1.5 text-zinc-200">
          <Compass className="w-3.5 h-3.5 text-orange-400" />
          <span className="font-mono tracking-wider">{(stats.distanceTraveled / 1000).toFixed(2)} KM</span>
        </div>
        <div className="text-zinc-600">•</div>
        <div className="text-zinc-400 tracking-wider">
          {Math.floor(stats.timeDriven / 60)}:
          {(stats.timeDriven % 60).toString().padStart(2, '0')} DRIVEN
        </div>
        {cruiseActive && (
          <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[10px] font-bold uppercase tracking-widest">
            Cruise
          </div>
        )}
      </div>

      {/* Center Left / Right Mobile Touch Controls */}
      <div className="flex items-end justify-between w-full pointer-events-none pb-2">
        {/* Left Side: Steering Touch Controls */}
        <div className="flex items-center gap-3 pointer-events-auto">
          <button
            onPointerDown={() => onSetControls({ steer: -1 })}
            onPointerUp={() => onSetControls({ steer: 0 })}
            onPointerLeave={() => onSetControls({ steer: 0 })}
            className="w-16 h-16 rounded-full bg-black/60 active:bg-white active:text-black hover:bg-black/80 text-white border border-white/15 backdrop-blur-xl flex items-center justify-center shadow-2xl transition-all active:scale-95 cursor-pointer"
            title="Steer Left"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          <button
            onPointerDown={() => onSetControls({ steer: 1 })}
            onPointerUp={() => onSetControls({ steer: 0 })}
            onPointerLeave={() => onSetControls({ steer: 0 })}
            className="w-16 h-16 rounded-full bg-black/60 active:bg-white active:text-black hover:bg-black/80 text-white border border-white/15 backdrop-blur-xl flex items-center justify-center shadow-2xl transition-all active:scale-95 cursor-pointer"
            title="Steer Right"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        </div>

        {/* Right Side: Gas & Brake Touch Controls */}
        <div className="flex items-center gap-3 pointer-events-auto">
          <button
            onPointerDown={() => onSetControls({ brake: 1 })}
            onPointerUp={() => onSetControls({ brake: 0 })}
            onPointerLeave={() => onSetControls({ brake: 0 })}
            className="w-16 h-16 rounded-full bg-black/70 active:bg-rose-500 hover:bg-black/90 text-white border border-rose-500/30 backdrop-blur-xl flex flex-col items-center justify-center shadow-2xl transition-all active:scale-95 cursor-pointer"
            title="Brake"
          >
            <ArrowDown className="w-6 h-6" />
            <span className="text-[9px] font-bold uppercase tracking-wider">Brake</span>
          </button>

          <button
            onPointerDown={() => onSetControls({ throttle: 1 })}
            onPointerUp={() => onSetControls({ throttle: 0 })}
            onPointerLeave={() => onSetControls({ throttle: 0 })}
            className="w-16 h-16 rounded-full bg-white active:bg-zinc-200 text-black font-black border border-white/40 backdrop-blur-xl flex flex-col items-center justify-center shadow-2xl transition-all active:scale-95 cursor-pointer"
            title="Accelerate / Drive"
          >
            <ArrowUp className="w-6 h-6 stroke-[3]" />
            <span className="text-[9px] font-extrabold tracking-widest uppercase">DRIVE</span>
          </button>
        </div>
      </div>

      {/* Bottom Main Cockpit Cluster & Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pointer-events-auto">
        {/* Radio Ambient Player */}
        <RadioPlayer currentStation={radioStation} onStationChange={onStationChange} />

        {/* Speedometer Instrument Gauge */}
        <div className="bg-gradient-to-b from-zinc-900/90 to-black/90 backdrop-blur-2xl px-8 py-3.5 rounded-3xl border border-white/10 shadow-2xl flex items-center gap-6">
          {/* Digital Speed */}
          <div className="text-center">
            <div className="text-5xl md:text-6xl font-light tracking-tighter text-white font-mono leading-none">
              {stats.speed}
            </div>
            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mt-0.5">
              KM/H SPEED
            </div>
          </div>

          {/* Vertical Divider */}
          <div className="w-[1px] h-10 bg-white/10" />

          {/* RPM Tachometer & Gear */}
          <div className="space-y-1.5 w-36">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-zinc-400 uppercase tracking-wider">GEAR {stats.gear}</span>
              <span className="text-zinc-200 font-mono">{stats.rpm} RPM</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-400 via-amber-400 to-rose-500 transition-all duration-75"
                style={{ width: `${rpmPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick Function Buttons (Horn, Headlights, Cruise, Boost) */}
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-xl p-1.5 rounded-full border border-white/10">
          <button
            onClick={handleHorn}
            className="p-3 rounded-full bg-white/5 hover:bg-white/15 active:bg-white active:text-black text-white transition-colors cursor-pointer"
            title="Horn (H)"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          <button
            onClick={handleToggleLights}
            className={`p-3 rounded-full transition-colors cursor-pointer ${
              headlightsOn
                ? 'bg-white text-black shadow-md'
                : 'bg-white/5 hover:bg-white/15 text-white'
            }`}
            title="Headlights (L)"
          >
            <Lightbulb className="w-4 h-4" />
          </button>

          <button
            onClick={handleToggleCruise}
            className={`p-3 rounded-full transition-colors cursor-pointer ${
              cruiseActive
                ? 'bg-orange-500 text-white shadow-md'
                : 'bg-white/5 hover:bg-white/15 text-white'
            }`}
            title="Cruise Control (C)"
          >
            <Zap className="w-4 h-4" />
          </button>

          <button
            onPointerDown={() => onSetControls({ boost: true })}
            onPointerUp={() => onSetControls({ boost: false })}
            onPointerLeave={() => onSetControls({ boost: false })}
            className={`px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              controls.boost
                ? 'bg-rose-500 text-white shadow-lg animate-pulse'
                : 'bg-white/5 hover:bg-white/15 text-rose-400'
            }`}
            title="Nitro Boost (Shift)"
          >
            BOOST
          </button>
        </div>
      </div>
    </div>
  );
};
