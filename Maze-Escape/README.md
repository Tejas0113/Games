<div align="center">

# 🌀 Maze Escape 3D

### Procedurally generated 3D maze navigation game with dark futuristic visuals and Web Audio.

![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![Three.js](https://img.shields.io/badge/Three.js-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Live Demo**](https://maze-escape-nu.vercel.app) · [**Back to Games**](https://github.com/Tejas0113/Games) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Maze-Escape` and consolidated into [`Tejas0113/Games`](https://github.com/Tejas0113/Games) for a cleaner portfolio structure.

## Overview

Maze Escape 3D challenges players to escape procedurally generated 3D labyrinths built with Three.js. It combines smooth 3D camera controls, an overhead minimap, mobile-friendly virtual joystick controls, pause/completion flows, and procedural browser-generated audio.

## Key Features

- Procedural 3D maze generation (`src/utils/mazeGenerator.ts`)
- Real-time Three.js 3D viewport (`src/components/Maze3DCanvas.tsx`)
- Live minimap radar, HUD, pause menu, and completion modal with confetti feedback
- On-screen virtual joystick for touch and mobile gameplay
- Synthesized Web Audio sound effects (`src/utils/audio.ts`)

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
Maze-Escape/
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
      CompletionModal.tsx
      HUD.tsx
      Maze3DCanvas.tsx
      Minimap.tsx
      PauseModal.tsx
      StartScreen.tsx
      VirtualJoystick.tsx
    utils/
      audio.ts
      mazeGenerator.ts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Games.git
cd Games/Maze-Escape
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
