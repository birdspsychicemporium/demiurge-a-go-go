# Demiurge project guide

## Overview

Demiurge is a client-only React canvas game packaged for web, Android, and iOS with Vite and Capacitor. There is no backend or database. Lifetime stats and sound preferences are stored in localStorage.

The loop is egg → hatch → alive → critical → burst → wheel turn → rebirth → egg. The player rubs the demiurge, offers light, gives a pacifier, and sings to it. Its swell is inevitable; the final form fills the screen as a grotesque, undulating pixel-art mass of flesh, mouths, eyes, and teeth.

## Source layout

- `src/game/engine.ts`: mutable game state, tuning, phases, actions, update step, and HUD snapshot.
- `src/game/render.ts`: procedural low-resolution canvas renderer and overlay.
- `src/game/pixel.ts`: offscreen low-resolution buffer, fixed palette quantization, and nearest-neighbour presentation.
- `src/game/audio.ts`: synthesized sound effects and generative dream-pop music using Web Audio.
- `src/components/DemiurgeGame.tsx`: React canvas loop, touch/mouse/keyboard input, HUD, and local persistence.
- `src/main.tsx`: client-only React entry point.
- `src/styles.css`: dark pixel-game HUD styles and Tailwind CSS 4 import.
- `capacitor.config.ts`: Capacitor app identity and web output directory.

## Conventions

- Preserve the pixel-art aesthetic. Do not replace it with painterly or illustrated rendering.
- Keep engine state and simulation in `engine.ts`; rendering belongs in `render.ts`; audio belongs in `audio.ts`.
- The canvas renders every frame. React HUD snapshots update at roughly 10 Hz; do not move per-frame state into React.
- Procedural anatomy should remain stable for one life and vary on rebirth.
- Audio initializes only after a user gesture to respect mobile autoplay policies.
- Keep localStorage access inside React effects or user callbacks.
- TypeScript is strict with `noUnusedLocals` and `noUnusedParameters`.

## Commands

```sh
pnpm dev
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm exec cap sync
```

See `MOBILE_BUILD.md` for Android/iOS setup and signing requirements.
