<div align="center">

# 🎲 Tic Tac Toe 3D

### Classic Tic Tac Toe reimagined in immersive 3D with lighting, animations, and AI play.

![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![Three.js](https://img.shields.io/badge/Three.js-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Live Demo**](https://tic-tac-toe-3-d-gamma.vercel.app) · [**Back to Games**](https://github.com/Tejas0113/Games) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Tic-Tac-Toe-3D` and consolidated into [`Tejas0113/Games`](https://github.com/Tejas0113/Games) for a cleaner portfolio structure.

## Overview

A modern Three.js reimagining of Tic Tac Toe featuring a 3D board rendered with realistic lighting and camera motion, single-player AI and two-player modes, live scoreboard tracking, win celebrations, and synthesized audio feedback.

## Key Features

- Interactive Three.js 3D board (`src/components/ThreeCanvas.tsx`)
- AI opponent and local 2-player mode selection (`src/utils/gameLogic.ts`)
- Persistent scoreboard, turn indicator, info modal, and win celebration modal
- Custom sound effects (`src/utils/soundEffects.ts`) and confetti transitions

## Tech Stack

- **React**
- **TypeScript**
- **Vite**
- **Tailwind CSS**
- **Three.js**
- **Motion**
- **Lucide Icons**
- **Canvas Confetti**
- **Google GenAI**
- **Express**

## Project Structure

```text
Tic-Tac-Toe-3D/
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
      GameControls.tsx
      InfoModal.tsx
      LandingHero.tsx
      ModeSelectModal.tsx
      ScoreBoard.tsx
      ThreeCanvas.tsx
      TurnIndicator.tsx
      WinModal.tsx
    utils/
      gameLogic.ts
      soundEffects.ts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Games.git
cd Games/Tic-Tac-Toe-3D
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
