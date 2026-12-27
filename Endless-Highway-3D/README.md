<div align="center">

# 🏎️ Endless Highway 3D

### 3D endless highway driving game with procedural roads, traffic dodging, and a car garage.

![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![Three.js](https://img.shields.io/badge/Three.js-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Live Demo**](https://endless-highway-10.vercel.app) · [**Back to Games**](https://github.com/Tejas0113/Games) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Endless-Highway-1.0` and consolidated into [`Tejas0113/Games`](https://github.com/Tejas0113/Games) for a cleaner portfolio structure.

## Overview

Endless Highway 3D is a fast-paced browser racing game built with Three.js where players weave through traffic on procedurally generated infinite highways. It ships with multiple vehicles in a garage screen, HUD telemetry, touch controls, pause/settings modals, and synthesized audio.

## Key Features

- Infinite procedural road and traffic manager (`src/game/roadManager.ts`)
- Custom Three.js engine and 3D vehicle models (`src/game/engine.ts`, `src/game/models.ts`)
- Playable vehicle garage powered by `src/game/carsData.ts`
- Responsive HUD, touch controls, how-to-play guide, pause, settings & game-over screens
- Built-in Web Audio sound engine (`src/game/audio.ts`)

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
Endless-Highway-3D/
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
    components/
      GameOverModal.tsx
      Garage.tsx
      HUD.tsx
      HowToPlayModal.tsx
      MainMenu.tsx
      PauseModal.tsx
      SettingsModal.tsx
      TouchControls.tsx
    game/
      audio.ts
      carsData.ts
      engine.ts
      models.ts
      roadManager.ts
      trafficManager.ts
      types.ts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Games.git
cd Games/Endless-Highway-3D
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
