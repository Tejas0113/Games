<div align="center">

# 🖐️ HAND//FORCE — Gesture-Controlled Alien Defense

### Browser-based alien defense game powered by real-time webcam hand tracking.

![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![Three.js](https://img.shields.io/badge/Three.js-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Live Demo**](https://hand-gesture-fight.vercel.app) · [**Back to Games**](https://github.com/Tejas0113/Games) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Hand-Gesture-Fight` and consolidated into [`Tejas0113/Games`](https://github.com/Tejas0113/Games) for a cleaner portfolio structure.

## Overview

HAND//FORCE turns your hands into the controller using MediaPipe Hands directly in the browser. It includes a guided initialization and calibration flow, training mode, mission briefings, live camera-backed combat HUD, command center, and custom game/sound engines.

## Key Features

- Real-time webcam hand tracking via `@mediapipe/hands` (`src/services/handTracker.ts`)
- Full game loop and combat engine (`src/services/gameEngine.ts`)
- Mission system with briefing, training, calibration, and completion screens (`src/data/missions.ts`)
- Camera background overlay with sci-fi battle HUD and pause/settings modals
- Procedural audio engine (`src/services/soundEngine.ts`)

## Tech Stack

- **React**
- **TypeScript**
- **Vite**
- **Tailwind CSS**
- **Three.js**
- **MediaPipe Hands**
- **Motion**
- **Lucide Icons**
- **Google GenAI**
- **Express**

## Project Structure

```text
Hand-Gesture-Fight/
.env.example
.gitignore
bun.lock
index.html
metadata.json
package.json
tsconfig.json
vite.config.ts
  src/
    App.tsx
    index.css
    main.tsx
    types.ts
    components/
      BattleHUD.tsx
      CalibrationScreen.tsx
      CameraBackground.tsx
      CommandCenterScreen.tsx
      GameOverScreen.tsx
      HowToPlayModal.tsx
      InitializationScreen.tsx
      LandingScreen.tsx
      MissionBriefingScreen.tsx
      MissionCompleteScreen.tsx
      PauseModal.tsx
      SettingsModal.tsx
      TrainingScreen.tsx
    data/
      missions.ts
    services/
      gameEngine.ts
      handTracker.ts
      soundEngine.ts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Games.git
cd Games/Hand-Gesture-Fight
npm install
npm run dev
```

### Environment Variables

If you enable optional AI/server features, copy `.env.example` to `.env` and supply the required values:

```bash
cp .env.example .env
```

### Production Build

```bash
npm run build
```

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

---

<div align="center">
  Built by <a href="https://github.com/Tejas0113"><strong>Tejas Namde</strong></a> · B.Tech CSE (Cybersecurity), ITM Skills University
</div>
