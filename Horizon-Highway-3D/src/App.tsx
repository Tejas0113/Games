import React, { useEffect, useRef, useState } from 'react';
import {
  VehicleConfig,
  WeatherType,
  CameraView,
  PlayerControls,
  DrivingStats,
  AudioSettings,
  GameSettings,
} from './types';
import { VEHICLES } from './data/vehicles';
import { SceneManager } from './three/SceneManager';
import { soundEngine } from './audio/soundEngine';
import { StartMenu } from './components/StartMenu';
import { GarageShowroom } from './components/GarageShowroom';
import { GameHUD } from './components/GameHUD';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneManagerRef = useRef<SceneManager | null>(null);

  // App UI State
  const [currentScreen, setCurrentScreen] = useState<'menu' | 'garage' | 'driving'>('menu');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Vehicle & Weather
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleConfig>(VEHICLES[0]);
  const [selectedColorHex, setSelectedColorHex] = useState<string>(VEHICLES[0].defaultColor);
  const [currentWeather, setCurrentWeather] = useState<WeatherType>('day');
  const [cameraView, setCameraView] = useState<CameraView>('chase');

  // Audio & Radio
  const [radioStation, setRadioStation] = useState(1);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    masterVolume: 0.8,
    engineVolume: 0.75,
    ambienceVolume: 0.65,
    radioVolume: 0.55,
    effectsVolume: 0.8,
    isMuted: false,
    radioStation: 1,
  });

  const [gameSettings, setGameSettings] = useState<GameSettings>({
    graphicsQuality: 'high',
    motionBlur: true,
    speedLines: true,
    fov: 65,
    cameraTilt: true,
    autoSteerAssist: false,
    cruiseControl: false,
    units: 'kmh',
  });

  // Driving Telemetry
  const [telemetry, setTelemetry] = useState<DrivingStats>({
    speed: 0,
    rpm: 1000,
    gear: 1,
    distanceTraveled: 0,
    timeDriven: 0,
    topSpeedReached: 0,
    currentLane: 2,
  });

  // Active Controls state
  const controlsRef = useRef<PlayerControls>({
    throttle: 0,
    brake: 0,
    steer: 0,
    handbrake: false,
    boost: false,
    horn: false,
    headlights: false,
    wipers: false,
  });

  // Sync controls with window for high-performance physics loop
  (window as any).__CURRENT_CONTROLS = controlsRef.current;

  // Initialize Three.js scene once mounted
  useEffect(() => {
    if (!containerRef.current || sceneManagerRef.current) return;

    const manager = new SceneManager(
      containerRef.current,
      selectedVehicle,
      currentWeather,
      (stats) => {
        setTelemetry(stats);
      }
    );

    sceneManagerRef.current = manager;

    return () => {
      manager.dispose();
      sceneManagerRef.current = null;
    };
  }, []);

  // Keyboard Event Listeners for smooth driving controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Initialize audio context on any key press
      soundEngine.init();

      if (e.repeat && !['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        return;
      }

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          controlsRef.current.throttle = 1;
          break;
        case 'KeyS':
        case 'ArrowDown':
          controlsRef.current.brake = 1;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          controlsRef.current.steer = -1;
          break;
        case 'KeyD':
        case 'ArrowRight':
          controlsRef.current.steer = 1;
          break;
        case 'Space':
          controlsRef.current.handbrake = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          controlsRef.current.boost = true;
          break;
        case 'KeyC': {
          // Cycle camera
          const views: CameraView[] = ['chase', 'cinematic', 'hood', 'cockpit'];
          setCameraView((prev) => {
            const nextIdx = (views.indexOf(prev) + 1) % views.length;
            const nextView = views[nextIdx];
            sceneManagerRef.current?.setCameraView(nextView);
            return nextView;
          });
          break;
        }
        case 'KeyH':
          soundEngine.playHorn(selectedVehicle.id);
          break;
        case 'KeyL':
          sceneManagerRef.current?.toggleHeadlights();
          break;
        case 'Escape':
          if (currentScreen === 'driving') {
            setCurrentScreen('menu');
            sceneManagerRef.current?.setMode('game');
          }
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          controlsRef.current.throttle = 0;
          break;
        case 'KeyS':
        case 'ArrowDown':
          controlsRef.current.brake = 0;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          if (controlsRef.current.steer < 0) controlsRef.current.steer = 0;
          break;
        case 'KeyD':
        case 'ArrowRight':
          if (controlsRef.current.steer > 0) controlsRef.current.steer = 0;
          break;
        case 'Space':
          controlsRef.current.handbrake = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          controlsRef.current.boost = false;
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [currentScreen, selectedVehicle]);

  // Handle Mode transitions
  const handleStartDriving = () => {
    soundEngine.init();
    setCurrentScreen('driving');
    sceneManagerRef.current?.setMode('game');
    sceneManagerRef.current?.spawnVehicle(selectedVehicle, selectedColorHex);
    sceneManagerRef.current?.applyWeather(currentWeather);
  };

  const handleOpenGarage = () => {
    soundEngine.init();
    setCurrentScreen('garage');
    sceneManagerRef.current?.setMode('showroom');
    sceneManagerRef.current?.updateShowroomVehicle(selectedVehicle, selectedColorHex);
  };

  const handleBackToMenu = () => {
    setCurrentScreen('menu');
    sceneManagerRef.current?.setMode('game');
    sceneManagerRef.current?.spawnVehicle(selectedVehicle, selectedColorHex);
    sceneManagerRef.current?.applyWeather(currentWeather);
  };

  const handleSelectVehicle = (veh: VehicleConfig) => {
    setSelectedVehicle(veh);
    setSelectedColorHex(veh.defaultColor);
    if (sceneManagerRef.current) {
      if (currentScreen === 'garage') {
        sceneManagerRef.current.updateShowroomVehicle(veh, veh.defaultColor);
      } else {
        sceneManagerRef.current.spawnVehicle(veh, veh.defaultColor);
      }
    }
  };

  const handleSelectColor = (colorHex: string) => {
    setSelectedColorHex(colorHex);
    sceneManagerRef.current?.setVehicleColor(colorHex);
  };

  const handleSelectWeather = (weather: WeatherType) => {
    setCurrentWeather(weather);
    sceneManagerRef.current?.applyWeather(weather);
  };

  const handleSelectCamera = (cam: CameraView) => {
    setCameraView(cam);
    sceneManagerRef.current?.setCameraView(cam);
  };

  const handleSetControls = (ctrls: Partial<PlayerControls>) => {
    soundEngine.init();
    controlsRef.current = { ...controlsRef.current, ...ctrls };
    (window as any).__CURRENT_CONTROLS = controlsRef.current;
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black select-none font-sans">
      {/* 3D WebGL Canvas Container */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Screen 1: Start Menu */}
      {currentScreen === 'menu' && (
        <StartMenu
          currentVehicle={selectedVehicle}
          currentWeather={currentWeather}
          onPlay={handleStartDriving}
          onOpenGarage={handleOpenGarage}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onSelectWeather={handleSelectWeather}
        />
      )}

      {/* Screen 2: 3D Garage Showroom */}
      {currentScreen === 'garage' && (
        <GarageShowroom
          selectedVehicle={selectedVehicle}
          selectedColorHex={selectedColorHex}
          onSelectVehicle={handleSelectVehicle}
          onSelectColor={handleSelectColor}
          onDrive={handleStartDriving}
          onBack={handleBackToMenu}
        />
      )}

      {/* Screen 3: In-Game Active HUD */}
      {currentScreen === 'driving' && (
        <GameHUD
          vehicle={selectedVehicle}
          weather={currentWeather}
          cameraView={cameraView}
          stats={telemetry}
          controls={controlsRef.current}
          onSetControls={handleSetControls}
          onSelectWeather={handleSelectWeather}
          onSelectCamera={handleSelectCamera}
          onOpenMenu={() => setCurrentScreen('menu')}
          onOpenGarage={handleOpenGarage}
          radioStation={radioStation}
          onStationChange={setRadioStation}
        />
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        audioSettings={audioSettings}
        onUpdateAudio={(st) => setAudioSettings((p) => ({ ...p, ...st }))}
        gameSettings={gameSettings}
        onUpdateGameSettings={(st) => setGameSettings((p) => ({ ...p, ...st }))}
      />
    </div>
  );
}
