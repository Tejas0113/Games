/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  BoardState,
  Player,
  GameMode,
  AIDifficulty,
  GameStatus,
  ScoreState,
  WinResult,
} from './types';
import { checkWin, getAIMove } from './utils/gameLogic';
import { soundManager } from './utils/soundEffects';
import { ThreeCanvas } from './components/ThreeCanvas';
import { ScoreBoard } from './components/ScoreBoard';
import { TurnIndicator } from './components/TurnIndicator';
import { GameControls } from './components/GameControls';
import { LandingHero } from './components/LandingHero';
import { WinModal } from './components/WinModal';
import { ModeSelectModal } from './components/ModeSelectModal';
import { InfoModal } from './components/InfoModal';

const INITIAL_BOARD: BoardState = Array(9).fill(null);

export default function App() {
  // Game Setup & Status
  const [viewMode, setViewMode] = useState<'landing' | 'game'>('landing');
  const [gameStatus, setGameStatus] = useState<GameStatus>('idle');
  const [board, setBoard] = useState<BoardState>(INITIAL_BOARD);
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [gameMode, setGameMode] = useState<GameMode>('ai');
  const [difficulty, setDifficulty] = useState<AIDifficulty>('hard');
  const [userPlayer] = useState<Player>('X'); // Human is X by default

  // Interactions & AI State
  const [hoveredCell, setHoveredCell] = useState<number | null>(null);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [winResult, setWinResult] = useState<WinResult | null>(null);

  // Sound & Modals
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => soundManager.isEnabled());
  const [isModeModalOpen, setIsModeModalOpen] = useState<boolean>(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);

  // Score System with Session Persistence
  const [score, setScore] = useState<ScoreState>(() => {
    try {
      const saved = sessionStorage.getItem('ttt_3d_score');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {}
    return { x: 0, o: 0, draws: 0 };
  });

  // Save score on change
  useEffect(() => {
    try {
      sessionStorage.setItem('ttt_3d_score', JSON.stringify(score));
    } catch {}
  }, [score]);

  // Start new match or restart current round
  const restartRound = useCallback(() => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setGameStatus('playing');
    setWinResult(null);
    setIsAiThinking(false);
    setHoveredCell(null);
  }, []);

  const handleStartGame = (mode: GameMode, diff: AIDifficulty) => {
    setGameMode(mode);
    setDifficulty(diff);
    setViewMode('game');
    restartRound();
  };

  const handleNewGameMode = () => {
    setViewMode('landing');
    setGameStatus('idle');
    setWinResult(null);
    setBoard(Array(9).fill(null));
  };

  const handleToggleSound = () => {
    const newState = soundManager.toggleSound();
    setSoundEnabled(newState);
  };

  const handleResetScore = () => {
    const reset = { x: 0, o: 0, draws: 0 };
    setScore(reset);
    sessionStorage.removeItem('ttt_3d_score');
  };

  // Cell Click / Move Execution
  const makeMove = useCallback(
    (index: number, player: Player) => {
      if (board[index] !== null || gameStatus !== 'playing') return;

      // Play Sound
      if (player === 'X') {
        soundManager.playPlaceX();
      } else {
        soundManager.playPlaceO();
      }

      const nextBoard = [...board];
      nextBoard[index] = player;
      setBoard(nextBoard);

      // Check for Win or Draw
      const result = checkWin(nextBoard);

      if (result.winner) {
        setWinResult(result);
        if (result.winner === 'draw') {
          setGameStatus('draw');
          setScore((prev) => ({ ...prev, draws: prev.draws + 1 }));
          soundManager.playDraw();
        } else {
          setGameStatus('won');
          if (result.winner === 'X') {
            setScore((prev) => ({ ...prev, x: prev.x + 1 }));
          } else {
            setScore((prev) => ({ ...prev, o: prev.o + 1 }));
          }

          // Trigger Sound (Win vs Loss)
          if (gameMode === 'ai') {
            if (result.winner === userPlayer) {
              soundManager.playWin();
            } else {
              soundManager.playLose();
            }
          } else {
            soundManager.playWin();
          }
        }
      } else {
        // Next Player's Turn
        const nextPlayer = player === 'X' ? 'O' : 'X';
        setCurrentPlayer(nextPlayer);

        // If in AI mode and it's AI's turn, trigger AI move
        if (gameMode === 'ai' && nextPlayer !== userPlayer) {
          setIsAiThinking(true);
        }
      }
    },
    [board, gameMode, gameStatus, userPlayer]
  );

  // Handle Player Move Click from 3D Canvas
  const handleCellClick = (index: number) => {
    if (isAiThinking || gameStatus !== 'playing') return;
    if (gameMode === 'ai' && currentPlayer !== userPlayer) return;

    makeMove(index, currentPlayer);
  };

  // AI Move Runner
  useEffect(() => {
    if (!isAiThinking || gameStatus !== 'playing') return;

    const timer = setTimeout(() => {
      const aiPlayer: Player = userPlayer === 'X' ? 'O' : 'X';
      const aiMoveIndex = getAIMove(board, difficulty, aiPlayer);

      if (aiMoveIndex >= 0) {
        makeMove(aiMoveIndex, aiPlayer);
      }
      setIsAiThinking(false);
    }, 450); // Natural thinking & camera transition time

    return () => clearTimeout(timer);
  }, [isAiThinking, board, difficulty, gameStatus, makeMove, userPlayer]);

  // Handle Hover Sound
  const handleSetHoveredCell = (index: number | null) => {
    if (index !== null && index !== hoveredCell && board[index] === null && gameStatus === 'playing') {
      soundManager.playHover();
    }
    setHoveredCell(index);
  };

  return (
    <main
      id="tic-tac-toe-3d-root"
      className="relative w-screen h-screen overflow-hidden bg-[#08090d] text-neutral-100 flex flex-col justify-between select-none"
    >
      {/* Dynamic Background Atmosphere */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_40%,rgba(20,30,55,0.45)_0%,rgba(8,9,13,0.95)_75%)]" />

      {/* 3D WebGL Canvas Layer */}
      <div className="absolute inset-0 z-10">
        <ThreeCanvas
          board={board}
          onCellClick={handleCellClick}
          hoveredCell={hoveredCell}
          setHoveredCell={handleSetHoveredCell}
          currentPlayer={currentPlayer}
          isAiThinking={isAiThinking}
          gameStatus={gameStatus}
          winResult={winResult}
          viewMode={viewMode}
        />
      </div>

      {/* Landing View Overlay */}
      {viewMode === 'landing' ? (
        <LandingHero
          onStartGame={handleStartGame}
          selectedMode={gameMode}
          setSelectedMode={setGameMode}
          selectedDifficulty={difficulty}
          setSelectedDifficulty={setDifficulty}
        />
      ) : (
        /* Active Game HUD Overlay */
        <div className="relative z-20 w-full h-full flex flex-col justify-between pointer-events-none">
          {/* Top Scoreboard Bar */}
          <div className="pointer-events-auto">
            <ScoreBoard
              score={score}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
              onResetScore={handleResetScore}
              onOpenInfo={() => setIsInfoModalOpen(true)}
              onOpenModeSelect={() => setIsModeModalOpen(true)}
              mode={gameMode}
              difficulty={difficulty}
              currentPlayer={currentPlayer}
            />
          </div>

          {/* Center Space for 3D Board (Clickable directly) */}
          <div className="flex-1 flex items-center justify-center pointer-events-none" />

          {/* Bottom Section: Turn Indicator & Game Controls */}
          <div className="pointer-events-auto flex flex-col items-center">
            <TurnIndicator
              currentPlayer={currentPlayer}
              isAiThinking={isAiThinking}
              gameStatus={gameStatus}
              mode={gameMode}
              userPlayer={userPlayer}
            />
            <GameControls
              onRestart={restartRound}
              onNewGame={handleNewGameMode}
              onOpenModeSelect={() => setIsModeModalOpen(true)}
              mode={gameMode}
              difficulty={difficulty}
              gameStatus={gameStatus}
            />
          </div>
        </div>
      )}

      {/* Modals */}
      <WinModal
        gameStatus={gameStatus}
        winResult={winResult}
        mode={gameMode}
        userPlayer={userPlayer}
        onPlayAgain={restartRound}
        onNewGame={handleNewGameMode}
      />

      <ModeSelectModal
        isOpen={isModeModalOpen}
        onClose={() => setIsModeModalOpen(false)}
        currentMode={gameMode}
        currentDifficulty={difficulty}
        onApply={(newMode, newDiff) => {
          setGameMode(newMode);
          setDifficulty(newDiff);
          restartRound();
        }}
      />

      <InfoModal
        isOpen={isInfoModalOpen}
        onClose={() => setIsInfoModalOpen(false)}
      />
    </main>
  );
}
