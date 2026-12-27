import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  BestScores,
  CameraViewMode,
  GameState,
  GameStats,
  MAZE_CONFIGS,
  MazeData,
  MazeSizeKey,
} from './types';
import { generateMaze } from './utils/mazeGenerator';
import { sound } from './utils/audio';
import { Maze3DCanvas } from './components/Maze3DCanvas';
import { HUD } from './components/HUD';
import { VirtualJoystick } from './components/VirtualJoystick';
import { Minimap } from './components/Minimap';
import { StartScreen } from './components/StartScreen';
import { CompletionModal } from './components/CompletionModal';
import { PauseModal } from './components/PauseModal';

export default function App() {
  // Game Setup State
  const [selectedSize, setSelectedSize] = useState<MazeSizeKey>('medium');
  const [mazeData, setMazeData] = useState<MazeData>(() =>
    generateMaze(MAZE_CONFIGS.medium.gridSize)
  );
  const [gameState, setGameState] = useState<GameState>('start');
  const [viewMode, setViewMode] = useState<CameraViewMode>('isometric');
  const [showMinimap, setShowMinimap] = useState(true);
  const [showSolutionPath, setShowSolutionPath] = useState(false);
  const [isMuted, setIsMuted] = useState(() => sound.getMuted());

  // In-Game Tracking State
  const [elapsedTime, setElapsedTime] = useState(0);
  const [moveCount, setMoveCount] = useState(0);
  const [wallCollisions, setWallCollisions] = useState(0);
  const [playerGridCoord, setPlayerGridCoord] = useState({ x: 1, z: 1 });
  const [inputVector, setInputVector] = useState({ x: 0, z: 0 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Best Scores in localStorage
  const [bestScores, setBestScores] = useState<BestScores>(() => {
    try {
      const saved = localStorage.getItem('maze_escape_best_scores');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // End Game Stats
  const [completedStats, setCompletedStats] = useState<GameStats | null>(null);

  // Detect touch capability
  useEffect(() => {
    const checkTouch = () => {
      setIsTouchDevice(
        'ontouchstart' in window ||
          navigator.maxTouchPoints > 0 ||
          window.matchMedia('(pointer: coarse)').matches
      );
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  // Timer Tick during active gameplay
  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      setElapsedTime((prev) => +(prev + 0.1).toFixed(1));
    }, 100);

    return () => clearInterval(interval);
  }, [gameState]);

  // Generate a new maze and start or reset
  const initNewMaze = useCallback(
    (sizeKey: MazeSizeKey, startImmediately: boolean = false) => {
      const config = MAZE_CONFIGS[sizeKey];
      const newMaze = generateMaze(config.gridSize);
      setMazeData(newMaze);
      setElapsedTime(0);
      setMoveCount(0);
      setWallCollisions(0);
      setPlayerGridCoord(newMaze.start);
      setInputVector({ x: 0, z: 0 });
      setCompletedStats(null);

      if (startImmediately) {
        setGameState('playing');
        sound.startAmbient();
      } else {
        setGameState('start');
        sound.stopAmbient();
      }
    },
    []
  );

  // Handle Game Start
  const handleStartGame = () => {
    initNewMaze(selectedSize, true);
  };

  // Handle Size Selection
  const handleSelectSize = (sizeKey: MazeSizeKey) => {
    setSelectedSize(sizeKey);
    initNewMaze(sizeKey, false);
  };

  // Handle Player Reaching Exit
  const handleExitReached = useCallback(() => {
    if (gameState !== 'playing') return;

    setGameState('completed');
    sound.stopAmbient();

    const finalTime = elapsedTime;
    const finalMoves = moveCount;
    const sizeConfig = MAZE_CONFIGS[selectedSize];
    const prevBest = bestScores[selectedSize];
    const isNewRecord = !prevBest || finalTime < prevBest;

    if (isNewRecord) {
      const updatedBest = { ...bestScores, [selectedSize]: finalTime };
      setBestScores(updatedBest);
      localStorage.setItem('maze_escape_best_scores', JSON.stringify(updatedBest));
    }

    // Calculate Star Rating (1 to 3) based on time & efficiency
    const optimalMoves = mazeData.shortestPathLength;
    const moveRatio = finalMoves / Math.max(1, optimalMoves);
    let rating = 1;
    if (moveRatio <= 1.35) {
      rating = 3;
    } else if (moveRatio <= 2.1) {
      rating = 2;
    }

    setCompletedStats({
      timeSeconds: finalTime,
      moveCount: finalMoves,
      wallCollisions,
      mazeSize: selectedSize,
      rating,
      isPersonalBest: isNewRecord,
    });
  }, [gameState, elapsedTime, moveCount, selectedSize, bestScores, mazeData.shortestPathLength, wallCollisions]);

  // Toggle Sound
  const handleToggleMute = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  // Cycle Camera View Mode
  const handleCycleViewMode = () => {
    setViewMode((prev) => {
      if (prev === 'isometric') return 'topdown';
      if (prev === 'topdown') return 'firstperson';
      return 'isometric';
    });
  };

  // Pause & Resume
  const handlePause = () => {
    if (gameState === 'playing') {
      setGameState('paused');
      sound.stopAmbient();
    }
  };

  const handleResume = () => {
    if (gameState === 'paused') {
      setGameState('playing');
      sound.startAmbient();
    }
  };

  const handleRestartCurrent = () => {
    initNewMaze(selectedSize, true);
  };

  const handleReturnToStart = () => {
    initNewMaze(selectedSize, false);
  };

  // Move Count Increment from 3D Canvas
  const handleMoveCountIncrement = useCallback(() => {
    setMoveCount((prev) => prev + 1);
  }, []);

  // Collision from 3D Canvas
  const handleCollision = useCallback(() => {
    setWallCollisions((prev) => prev + 1);
  }, []);

  // Exit Proximity update for spatial audio
  const handleUpdateProximity = useCallback((normalizedDist: number) => {
    sound.updatePortalProximity(normalizedDist);
  }, []);

  // Keyboard Shortcuts (P = Pause, R = Restart, M = Mute, V = View Mode)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        if (gameState === 'playing') handlePause();
        else if (gameState === 'paused') handleResume();
      } else if (e.key === 'r' || e.key === 'R') {
        if (gameState === 'playing' || gameState === 'paused') {
          handleRestartCurrent();
        }
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
      } else if (e.key === 'v' || e.key === 'V') {
        handleCycleViewMode();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black select-none font-sans text-slate-100">
      {/* 3D WebGL Three.js Canvas */}
      <Maze3DCanvas
        mazeData={mazeData}
        mazeConfig={MAZE_CONFIGS[selectedSize]}
        gameState={gameState}
        viewMode={viewMode}
        inputVector={inputVector}
        onMoveCountIncrement={handleMoveCountIncrement}
        onPlayerCoordChange={setPlayerGridCoord}
        onExitReached={handleExitReached}
        onCollision={handleCollision}
        onUpdateProximity={handleUpdateProximity}
        showSolutionPath={showSolutionPath}
      />

      {/* In-Game HUD (Visible during gameplay & paused) */}
      {(gameState === 'playing' || gameState === 'paused') && (
        <>
          <HUD
            elapsedTime={elapsedTime}
            moveCount={moveCount}
            mazeConfig={MAZE_CONFIGS[selectedSize]}
            viewMode={viewMode}
            isMuted={isMuted}
            showMinimap={showMinimap}
            showSolutionPath={showSolutionPath}
            onToggleMute={handleToggleMute}
            onCycleViewMode={handleCycleViewMode}
            onToggleMinimap={() => setShowMinimap((prev) => !prev)}
            onToggleSolution={() => setShowSolutionPath((prev) => !prev)}
            onPause={handlePause}
            onRestart={handleRestartCurrent}
          />

          {/* Minimap Overlay (Top right / below HUD) */}
          {showMinimap && (
            <div className="absolute top-20 right-3 sm:right-5 z-20 pointer-events-auto">
              <Minimap
                mazeData={mazeData}
                playerGridCoord={playerGridCoord}
                showSolution={showSolutionPath}
              />
            </div>
          )}

          {/* Mobile / Touch Virtual Joystick (Bottom Left) */}
          <div
            className={`absolute bottom-6 left-6 z-20 transition-opacity duration-300 ${
              isTouchDevice ? 'opacity-90' : 'opacity-30 hover:opacity-100'
            }`}
          >
            <VirtualJoystick
              onVectorChange={setInputVector}
              disabled={gameState !== 'playing'}
            />
          </div>
        </>
      )}

      {/* Start Screen Overlay */}
      {gameState === 'start' && (
        <StartScreen
          selectedSize={selectedSize}
          onSelectSize={handleSelectSize}
          onStartGame={handleStartGame}
          bestScores={bestScores}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Pause Screen Modal */}
      {gameState === 'paused' && (
        <PauseModal
          onResume={handleResume}
          onRestart={handleRestartCurrent}
          onChangeSize={handleReturnToStart}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Game Completed Screen Modal */}
      {gameState === 'completed' && completedStats && (
        <CompletionModal
          stats={completedStats}
          shortestPathLength={mazeData.shortestPathLength}
          onPlayAgain={handleRestartCurrent}
          onSelectSize={handleReturnToStart}
        />
      )}
    </main>
  );
}
