import React from 'react';
import { X, Sliders, Volume2, Monitor, Sun, CloudRain, MousePointer, Activity } from 'lucide-react';
import { GameSettings, GraphicsQuality, DayNightCycle } from '../game/types';
import { audioManager } from '../game/audio';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const handleGraphicsChange = (g: GraphicsQuality) => {
    audioManager.playClick();
    onUpdateSettings({ ...settings, graphics: g });
  };

  const handleDayNightChange = (dn: DayNightCycle) => {
    audioManager.playClick();
    onUpdateSettings({ ...settings, dayNight: dn });
  };

  const handleWeatherChange = (w: 'AUTO' | 'CLEAR' | 'RAIN') => {
    audioManager.playClick();
    onUpdateSettings({ ...settings, weather: w });
  };

  const handleToggle = (key: keyof GameSettings) => {
    audioManager.playClick();
    onUpdateSettings({ ...settings, [key]: !settings[key] });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none">
      <div className="glass-panel w-full max-w-lg rounded-3xl p-6 border border-slate-700/80 shadow-2xl flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="font-['Chakra_Petch'] text-2xl font-black text-white uppercase tracking-tight">
              GAME SETTINGS
            </h2>
          </div>
          <button
            id="settings-btn-close"
            onClick={() => {
              audioManager.playClick();
              onClose();
            }}
            className="glass-panel p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings Body */}
        <div className="flex flex-col gap-4 max-h-[70vh] overflow-y-auto pr-1">
          {/* Graphics Preset */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
              <Monitor className="w-4 h-4 text-cyan-400" />
              GRAPHICS QUALITY
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['LOW', 'MEDIUM', 'HIGH', 'ULTRA'] as GraphicsQuality[]).map((g) => (
                <button
                  key={g}
                  id={`settings-gfx-${g.toLowerCase()}`}
                  onClick={() => handleGraphicsChange(g)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    settings.graphics === g
                      ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20 font-black'
                      : 'glass-panel text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Sound FX & Music */}
          <div className="grid grid-cols-2 gap-3">
            <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-slate-200 uppercase">SOUND FX</span>
              </div>
              <button
                id="settings-toggle-sound"
                onClick={() => handleToggle('soundEnabled')}
                className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  settings.soundEnabled ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {settings.soundEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-slate-200 uppercase">MUSIC</span>
              </div>
              <button
                id="settings-toggle-music"
                onClick={() => handleToggle('musicEnabled')}
                className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  settings.musicEnabled ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {settings.musicEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Controls: Mouse Steering & Camera Shake */}
          <div className="grid grid-cols-2 gap-3">
            <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MousePointer className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-200 uppercase">MOUSE STEER</span>
              </div>
              <button
                id="settings-toggle-mouse-steer"
                onClick={() => handleToggle('mouseSteering')}
                className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  settings.mouseSteering ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {settings.mouseSteering ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold text-slate-200 uppercase">CAM SHAKE</span>
              </div>
              <button
                id="settings-toggle-shake"
                onClick={() => handleToggle('cameraShake')}
                className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  settings.cameraShake ? 'bg-indigo-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {settings.cameraShake ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Day / Night Environment Cycle */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-amber-400" />
              TIME OF DAY
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['AUTO', 'DAY', 'SUNSET', 'NIGHT'] as DayNightCycle[]).map((dn) => (
                <button
                  key={dn}
                  id={`settings-daynight-${dn.toLowerCase()}`}
                  onClick={() => handleDayNightChange(dn)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    settings.dayNight === dn
                      ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                      : 'glass-panel text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {dn}
                </button>
              ))}
            </div>
          </div>

          {/* Weather Settings */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
              <CloudRain className="w-4 h-4 text-blue-400" />
              WEATHER PRESET
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['AUTO', 'CLEAR', 'RAIN'] as ('AUTO' | 'CLEAR' | 'RAIN')[]).map((w) => (
                <button
                  key={w}
                  id={`settings-weather-${w.toLowerCase()}`}
                  onClick={() => handleWeatherChange(w)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    settings.weather === w
                      ? 'bg-blue-500 text-slate-950 font-black shadow-lg shadow-blue-500/20'
                      : 'glass-panel text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          {/* Show FPS Toggle */}
          <div className="glass-panel p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200 uppercase">SHOW FPS COUNTER</span>
            <button
              id="settings-toggle-fps"
              onClick={() => handleToggle('showFps')}
              className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                settings.showFps ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.showFps ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Done Button */}
        <button
          id="settings-btn-save"
          onClick={() => {
            audioManager.playClick();
            onClose();
          }}
          className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-['Chakra_Petch'] text-base font-black tracking-wider uppercase shadow-xl active:scale-98 transition-all cursor-pointer"
        >
          SAVE & CLOSE
        </button>
      </div>
    </div>
  );
};
