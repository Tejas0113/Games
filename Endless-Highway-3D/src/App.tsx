/**
 * Endless Highway 3D - Main Application Entry
 * Orchestrates 3D Engine, HUD, Menu, Garage, Settings & Modals
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from './game/engine';
import { 
  GameState, 
  CameraMode, 
  GameSettings, 
  GameStats, 
  ToastMessage,
  BiomeType 
} from './game/types';
import { CARS_CATALOG } from './game/carsData';
import { HUD } from './components/HUD';
import { MainMenu } from './components/MainMenu';
import { Garage } from './components/Garage';
import { SettingsModal } from './components/SettingsModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { GameOverModal } from './components/GameOverModal';
import { PauseModal } from './components/PauseModal';
import { TouchControls } from './components/TouchControls';

const DEFAULT_SETTINGS: GameSettings = {
  graphics: 'HIGH',
  soundEnabled: true,
  musicEnabled: true,
  soundVolume: 0.8,
  musicVolume: 0.35,
  mouseSteering: false,
  cameraShake: true,
  weather: 'AUTO',
  dayNight: 'AUTO',
  showFps: false,
  speedUnit: 'KMH',
};

const INITIAL_STATS: GameStats = {
  distanceMeters: 0,
  speedKmh: 0,
  topSpeedReachedKmh: 0,
  score: 0,
  nearMisses: 0,
  combo: 1,
  overtakes: 0,
  timePlayedSeconds: 0,
  bestDistanceMeters: 0,
  bestScore: 0,
  isNewRecord: false,
};

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [gameState, setGameState] = useState<GameState>('MENU');
  const [previousState, setPreviousState] = useState<GameState>('MENU');
  const [cameraMode, setCameraMode] = useState<CameraMode>('THIRD_PERSON');
  const [currentBiome, setCurrentBiome] = useState<BiomeType>('COUNTRYSIDE');
  const [selectedCarId, setSelectedCarId] = useState<string>('apex_cruiser');
  const [selectedCarColor, setSelectedCarColor] = useState<string>('#ef4444');
  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const saved = localStorage.getItem('endless_hwy_settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [stats, setStats] = useState<GameStats>(INITIAL_STATS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [fps, setFps] = useState<number>(60);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Add toast notification with auto-expire
  const handleToast = useCallback((toast: ToastMessage) => {
    setToasts((prev) => [...prev.slice(-3), toast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id));
    }, 2200);
  }, []);

  // Initialize Game Engine on mount
  useEffect(() => {
    if (!containerRef.current || engineRef.current) return;

    // Detect touch device
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      setIsTouchDevice(true);
    }

    const engine = new GameEngine(containerRef.current, settings, {
      onStatsUpdate: (newStats) => {
        setStats(newStats);
        if (engineRef.current) {
          setFps(engineRef.current.getFps());
        }
      },
      onGameStateChange: (newState) => {
        setGameState(newState);
      },
      onToast: handleToast,
      onBiomeChange: (biome) => {
        setCurrentBiome(biome);
      },
    });

    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist settings
  const handleUpdateSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
    try {
      localStorage.setItem('endless_hwy_settings', JSON.stringify(newSettings));
    } catch {
      // Ignored
    }
    if (engineRef.current) {
      engineRef.current.updateSettings(newSettings);
    }
  };

  const handleStartPlay = () => {
    if (engineRef.current) {
      engineRef.current.startGame();
    }
  };

  const handlePause = () => {
    if (engineRef.current) {
      engineRef.current.pauseGame();
    }
  };

  const handleResume = () => {
    if (engineRef.current) {
      engineRef.current.resumeGame();
    }
  };

  const handleRestart = () => {
    if (engineRef.current) {
      engineRef.current.restartGame();
    }
  };

  const handleGoToMainMenu = () => {
    if (engineRef.current) {
      engineRef.current.goToMenu();
    }
  };

  const handleToggleCamera = () => {
    if (engineRef.current) {
      engineRef.current.toggleCameraMode();
      setCameraMode((prev) => (prev === 'THIRD_PERSON' ? 'CHASE' : prev === 'CHASE' ? 'HOOD' : 'THIRD_PERSON'));
    }
  };

  const handleToggleSound = () => {
    handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled });
  };

  const handleCarSelected = (carId: string, color: string) => {
    setSelectedCarId(carId);
    setSelectedCarColor(color);
    if (engineRef.current) {
      engineRef.current.selectCar(carId, color);
    }
  };

  const currentCar = CARS_CATALOG.find((c) => c.id === selectedCarId) || CARS_CATALOG[0];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none">
      {/* 3D Three.js WebGL Canvas Mount Container */}
      <div id="canvas-container" ref={containerRef} className="absolute inset-0 w-full h-full" />

      {/* Main Menu Overlay */}
      {gameState === 'MENU' && (
        <MainMenu
          stats={stats}
          selectedCarName={currentCar.name}
          soundEnabled={settings.soundEnabled}
          onPlay={handleStartPlay}
          onOpenGarage={() => setGameState('GARAGE')}
          onOpenSettings={() => {
            setPreviousState('MENU');
            setGameState('SETTINGS');
          }}
          onOpenHowToPlay={() => {
            setPreviousState('MENU');
            setGameState('HOW_TO_PLAY');
          }}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* Garage 3D Showroom Overlay */}
      {gameState === 'GARAGE' && (
        <Garage
          selectedCarId={selectedCarId}
          selectedColor={selectedCarColor}
          bestDistanceMeters={stats.bestDistanceMeters}
          onSelectCar={handleCarSelected}
          onBack={() => setGameState('MENU')}
          onStartDrive={handleStartPlay}
        />
      )}

      {/* In-Game Active HUD Overlay */}
      {gameState === 'PLAYING' && (
        <>
          <HUD
            stats={stats}
            cameraMode={cameraMode}
            currentBiome={currentBiome}
            toasts={toasts}
            soundEnabled={settings.soundEnabled}
            showFps={settings.showFps}
            fps={fps}
            onToggleCamera={handleToggleCamera}
            onToggleSound={handleToggleSound}
            onPause={handlePause}
          />

          {/* Touch / Mobile Controls */}
          {isTouchDevice && (
            <TouchControls
              onSteerChange={(val) => {
                if (engineRef.current) engineRef.current.setTouchControls(val, false, false);
              }}
              onGasChange={(pressed) => {
                if (engineRef.current) engineRef.current.setTouchControls(0, pressed, false);
              }}
              onBrakeChange={(pressed) => {
                if (engineRef.current) engineRef.current.setTouchControls(0, false, pressed);
              }}
            />
          )}
        </>
      )}

      {/* Pause Menu Dialog */}
      {gameState === 'PAUSED' && (
        <PauseModal
          onResume={handleResume}
          onRestart={handleRestart}
          onOpenSettings={() => {
            setPreviousState('PAUSED');
            setGameState('SETTINGS');
          }}
          onMainMenu={handleGoToMainMenu}
        />
      )}

      {/* Game Over Crash Screen */}
      {gameState === 'GAMEOVER' && (
        <GameOverModal
          stats={stats}
          onRestart={handleRestart}
          onMainMenu={handleGoToMainMenu}
          onGarage={() => {
            handleGoToMainMenu();
            setGameState('GARAGE');
          }}
        />
      )}

      {/* Settings Modal */}
      {gameState === 'SETTINGS' && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setGameState(previousState)}
        />
      )}

      {/* How To Play Modal */}
      {gameState === 'HOW_TO_PLAY' && (
        <HowToPlayModal onClose={() => setGameState(previousState)} />
      )}
    </div>
  );
}
