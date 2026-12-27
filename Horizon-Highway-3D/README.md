<div align="center">

# 🌅 Horizon Highway 3D

### Relaxed 3D scenic driving experience with custom worlds, vehicle showroom, and built-in radio.

![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![Three.js](https://img.shields.io/badge/Three.js-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Back to Games**](https://github.com/Tejas0113/Games) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Horizon-Highway---3D-Scenic-Driving` and consolidated into [`Tejas0113/Games`](https://github.com/Tejas0113/Games) for a cleaner portfolio structure.

## Overview

Horizon Highway 3D focuses on atmosphere and exploration: cruise across selectable scenic environments built with Three.js, preview vehicles inside an interactive garage showroom, and toggle tracks on the in-car radio player.

## Key Features

- Three.js scene manager, procedural world builder, and 3D vehicle models (`src/three/`)
- Multiple scenic driving environments (`src/data/environments.ts`)
- Interactive garage showroom and vehicle roster (`src/data/vehicles.ts`, `src/components/GarageShowroom.tsx`)
- In-game radio player and audio synthesizer (`src/components/RadioPlayer.tsx`, `src/audio/soundEngine.ts`)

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
Horizon-Highway-3D/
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
    audio/
      soundEngine.ts
    components/
      GameHUD.tsx
      GarageShowroom.tsx
      RadioPlayer.tsx
      SettingsModal.tsx
      StartMenu.tsx
    data/
      environments.ts
      vehicles.ts
    three/
      SceneManager.ts
      vehicleModels.ts
      worldBuilder.ts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Games.git
cd Games/Horizon-Highway-3D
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
