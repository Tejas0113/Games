import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Play,
  Warehouse,
  Settings,
  Sparkles,
  Sun,
  Moon,
  CloudRain,
  Compass,
  Gauge,
  Music,
  Sliders,
  Volume2,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { VehicleConfig, WeatherType } from '../types';
import { WEATHER_PRESETS } from '../data/environments';
import { soundEngine } from '../audio/soundEngine';

interface StartMenuProps {
  currentVehicle: VehicleConfig;
  currentWeather: WeatherType;
  onPlay: () => void;
  onOpenGarage: () => void;
  onOpenSettings: () => void;
  onSelectWeather: (weather: WeatherType) => void;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  currentVehicle,
  currentWeather,
  onPlay,
  onOpenGarage,
  onOpenSettings,
  onSelectWeather,
}) => {
  const [currentTime, setCurrentTime] = useState('08:42');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  const handlePlayClick = () => {
    soundEngine.init();
    onPlay();
  };

  const weatherOptions: { id: WeatherType; label: string; icon: React.ReactNode }[] = [
    { id: 'day', label: 'Day Coast', icon: <Sun className="w-3.5 h-3.5 text-amber-400" /> },
    { id: 'autumn', label: 'Autumn Twilight', icon: <Sparkles className="w-3.5 h-3.5 text-orange-400" /> },
    { id: 'rainy', label: 'Misty Rain', icon: <CloudRain className="w-3.5 h-3.5 text-sky-400" /> },
    { id: 'night', label: 'Midnight Stars', icon: <Moon className="w-3.5 h-3.5 text-indigo-400" /> },
  ];

  const currentPreset = WEATHER_PRESETS[currentWeather] || WEATHER_PRESETS['day'];

  return (
    <div className="absolute inset-0 flex flex-col justify-between p-6 md:p-10 z-20 pointer-events-none select-none text-white font-sans overflow-hidden">
      {/* Background Ambient Glows & Perspective Line */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[200%] h-[420px] bg-gradient-to-t from-[#111] to-transparent opacity-60"
          style={{ clipPath: 'polygon(45% 0%, 55% 0%, 100% 100%, 0% 100%)' }}
        />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-[380px] bg-gradient-to-t from-orange-500/40 to-transparent opacity-40" />
        <div className="absolute top-16 left-16 w-48 h-48 bg-orange-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-24 right-24 w-72 h-72 bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 flex items-center justify-between pointer-events-auto"
      >
        <div className="flex flex-col">
          <div className="flex items-center gap-3">
            <h1 className="text-xl md:text-2xl font-bold tracking-[0.2em] uppercase text-white">
              Horizon Highway
            </h1>
          </div>
          <span className="text-[10px] text-zinc-500 tracking-[0.35em] uppercase font-medium mt-0.5">
            Cinematic Infinite Highway
          </span>
        </div>

        {/* Atmosphere Selector & Settings */}
        <div className="flex items-center gap-3">
          {/* Quick Weather Mood Switcher */}
          <div className="hidden sm:flex items-center bg-white/5 border border-white/10 rounded-full p-1 shadow-2xl backdrop-blur-md">
            {weatherOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => onSelectWeather(opt.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-medium tracking-wider uppercase transition-all ${
                  currentWeather === opt.id
                    ? 'bg-white/15 text-white shadow-sm border border-white/20'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2">
            <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
            <span className="text-[11px] font-medium tracking-widest uppercase text-zinc-300">
              {currentPreset.name.split(' ')[0]} Mode
            </span>
          </div>

          <button
            onClick={onOpenSettings}
            className="w-10 h-10 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </motion.header>

      {/* Main Center Area: Elegant 3-Column Display */}
      <motion.main
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.15 }}
        className="relative z-10 flex-1 flex flex-col justify-center items-center my-auto pointer-events-auto max-w-5xl mx-auto w-full px-4"
      >
        <div className="w-full flex flex-col md:flex-row items-center md:items-end justify-between gap-6 md:gap-8 mb-8">
          {/* Left Telemetry Column */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-1 order-2 md:order-1">
            <span className="text-6xl md:text-7xl font-light tracking-tighter text-white font-mono leading-none">
              {currentVehicle.topSpeed}
            </span>
            <span className="text-xs text-zinc-500 tracking-[0.2em] uppercase font-semibold">
              KM/H • Max Speed
            </span>
          </div>

          {/* Center Vehicle Showcase Card */}
          <div className="flex flex-col items-center gap-3 order-1 md:order-2 w-full max-w-md">
            <div className="w-full h-[200px] relative">
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[320px] h-[90px] bg-black/70 rounded-[40px] blur-2xl pointer-events-none" />
              <div className="w-full h-full bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-2xl shadow-2xl border border-white/10 relative overflow-hidden flex flex-col justify-between p-6">
                <div className="absolute top-0 left-0 w-full h-full opacity-25 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.4),transparent)] pointer-events-none" />

                {/* Top Badge */}
                <div className="flex items-center justify-between relative z-10">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-semibold">
                    {currentVehicle.category}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-orange-400 font-bold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-ping" />
                    Selected
                  </span>
                </div>

                {/* Bottom Vehicle Details */}
                <div className="relative z-10 mt-auto flex justify-between items-end">
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white">
                      {currentVehicle.name}
                    </h2>
                    <p className="text-xs text-zinc-400 tracking-wide mt-0.5">
                      {currentVehicle.tagline}
                    </p>
                  </div>
                  <button
                    onClick={onOpenGarage}
                    className="text-xs font-semibold text-zinc-300 hover:text-white underline underline-offset-4 decoration-white/30 transition-colors"
                  >
                    Change
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Clock / Info Column */}
          <div className="flex flex-col items-center md:items-end text-center md:text-right gap-1 order-3">
            <span className="text-6xl md:text-7xl font-light tracking-tighter text-white font-mono leading-none">
              {currentTime}
            </span>
            <span className="text-xs text-zinc-500 tracking-[0.2em] uppercase font-semibold">
              Local Time • Horizon
            </span>
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <nav className="flex flex-col sm:flex-row gap-3 md:gap-4 w-full sm:w-auto justify-center">
          <button
            onClick={handlePlayClick}
            className="px-10 md:px-12 py-4 bg-white text-black font-bold uppercase tracking-widest rounded-full hover:bg-zinc-200 transition-all shadow-xl hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-3 text-xs md:text-sm"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Drive</span>
          </button>

          <button
            onClick={onOpenGarage}
            className="px-8 py-4 bg-transparent border border-white/20 text-white font-bold uppercase tracking-widest rounded-full hover:bg-white/10 transition-colors backdrop-blur-md flex items-center justify-center gap-2 text-xs md:text-sm cursor-pointer"
          >
            <Warehouse className="w-4 h-4 text-orange-400" />
            <span>3D Garage</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="px-8 py-4 bg-transparent border border-white/20 text-white font-bold uppercase tracking-widest rounded-full hover:bg-white/10 transition-colors backdrop-blur-md flex items-center justify-center gap-2 text-xs md:text-sm cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-zinc-400" />
            <span>Settings</span>
          </button>
        </nav>
      </motion.main>

      {/* Footer Info Grid */}
      <motion.footer
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="relative z-10 p-4 md:p-6 mt-auto grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 border-t border-white/5 bg-black/40 backdrop-blur-md rounded-2xl md:rounded-none pointer-events-auto"
      >
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">
            Environment
          </span>
          <div className="flex items-center gap-1.5 my-0.5">
            <div className="w-2 h-2 rounded-full bg-white" />
            <div className="w-2 h-2 rounded-full bg-white/30" />
            <div className="w-2 h-2 rounded-full bg-white/30" />
            <div className="w-2 h-2 rounded-full bg-white/30" />
          </div>
          <span className="text-xs font-medium text-zinc-200 uppercase tracking-wider">
            Infinite Mountain Valley
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">
            Atmosphere
          </span>
          <span className="text-xs font-medium text-zinc-200 uppercase tracking-wider mt-1">
            {currentPreset.name}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">
            Audio Mix
          </span>
          <span className="text-xs font-medium text-zinc-200 uppercase tracking-wider mt-1">
            Lo-Fi Sunset & Engine Ambience
          </span>
        </div>

        <div className="flex flex-col gap-1.5 items-start md:items-end justify-center">
          <div className="flex items-center gap-3">
            <div className="text-left md:text-right">
              <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">
                Status
              </div>
              <div className="text-xs font-bold text-emerald-400 tracking-wider">
                SYSTEMS READY
              </div>
            </div>
            <div className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center bg-white/5">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-sm shadow-emerald-400" />
            </div>
          </div>
        </div>
      </motion.footer>
    </div>
  );
};

