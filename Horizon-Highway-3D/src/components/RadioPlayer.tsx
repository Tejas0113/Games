import React, { useState } from 'react';
import { Music, Volume2, VolumeX, SkipForward, Radio } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface RadioPlayerProps {
  currentStation: number;
  onStationChange: (station: number) => void;
}

const STATIONS = [
  { id: 1, name: 'Lo-Fi Sunset Cruise', genre: 'Chillhop / Warm Chords' },
  { id: 2, name: 'Midnight Synthwave', genre: 'Retro Dream Drive' },
  { id: 3, name: 'Mountain Meadow', genre: 'Calm Ambient Pads' },
  { id: 0, name: 'Radio Off', genre: 'Pure Engine & Wind' },
];

export const RadioPlayer: React.FC<RadioPlayerProps> = ({ currentStation, onStationChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const activeStationObj = STATIONS.find((s) => s.id === currentStation) || STATIONS[0];

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextIdx = (STATIONS.findIndex((s) => s.id === currentStation) + 1) % STATIONS.length;
    const nextStation = STATIONS[nextIdx].id;
    onStationChange(nextStation);
    soundEngine.setRadioStation(nextStation);
  };

  return (
    <div className="relative pointer-events-auto">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 bg-black/60 hover:bg-black/80 backdrop-blur-xl px-4 py-2.5 rounded-full border border-white/10 shadow-2xl cursor-pointer transition-all text-white"
      >
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStation !== 0 ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-white/5 text-zinc-500'}`}>
          <Radio className={`w-4 h-4 ${currentStation !== 0 ? 'animate-pulse' : ''}`} />
        </div>
        <div className="hidden sm:block text-left pr-1">
          <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
            <span>FM Radio</span>
            {currentStation !== 0 && <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-ping" />}
          </div>
          <div className="text-xs font-semibold truncate max-w-[130px] text-zinc-200">{activeStationObj.name}</div>
        </div>
        <button
          onClick={handleNext}
          className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          title="Next Station"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      {/* Popover Station Menu */}
      {isOpen && (
        <div className="absolute bottom-full mb-2 left-0 w-64 bg-zinc-950/95 backdrop-blur-2xl p-2 rounded-2xl border border-white/15 shadow-2xl space-y-1 z-30">
          <div className="px-3 py-1.5 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
            Select Ambient Station
          </div>
          {STATIONS.map((station) => (
            <button
              key={station.id}
              onClick={() => {
                onStationChange(station.id);
                soundEngine.setRadioStation(station.id);
                setIsOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                currentStation === station.id
                  ? 'bg-white/10 border border-white/15 text-white'
                  : 'hover:bg-white/5 text-zinc-400 hover:text-white'
              }`}
            >
              <div>
                <div className="text-xs font-bold">{station.name}</div>
                <div className="text-[10px] text-zinc-500">{station.genre}</div>
              </div>
              {currentStation === station.id && (
                <div className="w-2 h-2 rounded-full bg-orange-400 shadow-sm shadow-orange-400" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
