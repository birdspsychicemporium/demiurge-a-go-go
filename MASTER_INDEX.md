# Demiurge Master File Index

This file is the quick reference for the contents of the master project archive.

## Game source

| File | Responsibility |
|---|---|
| `src/components/DemiurgeGame.tsx` | Main React game component, canvas lifecycle, input handlers, HUD, and UI |
| `src/game/engine.ts` | Game state, six realms, needs, actions, lifecycle, update loop, and HUD snapshot |
| `src/game/render.ts` | Pixel-art scene drawing, Yama's Wheel, egg, demiurge, growth, and burst visuals |
| `src/game/pixel.ts` | Low-resolution offscreen canvas, fixed palette quantization, nearest-neighbour presentation |
| `src/game/audio.ts` | Synthesized sound effects, drone, and generative dream-pop music |
| `src/game/engine.test.ts` | Vitest coverage for hatching and HUD snapshot behavior |

## App and build files

| File | Responsibility |
|---|---|
| `src/main.tsx` | React application entry point |
| `src/styles.css` | Global styles, pixel UI styling, responsive layout |
| `src/lib/utils.ts` | Shared utility functions |
| `src/test/setup.ts` | Test environment setup |
| `index.html` | Vite HTML entry point |
| `vite.config.ts` | Vite + React + Tailwind build configuration |
| `vitest.config.ts` | Vitest configuration |
| `tsconfig.json` | TypeScript compiler settings |
| `eslint.config.js` | ESLint configuration |
| `components.json` | UI component generator configuration |
| `capacitor.config.ts` | Native app ID/name and web output directory |
| `package.json` | Dependencies and development/build/mobile scripts |
| `pnpm-lock.yaml` | pnpm dependency lockfile (refresh on first install as described in README) |
| `netlify.toml` | Netlify build/deployment configuration |
| `.gitignore` | Excludes generated dependencies, builds, and native folders |

## Documentation

- `README.md` — master project overview and complete first-run / platform setup steps.
- `MOBILE_BUILD.md` — expanded Android and iOS packaging guide.
- `MASTER_INDEX.md` — this file.

## Native folders

`android/` and `ios/` are generated locally with Capacitor. They are not included in this source archive. See `README.md` or `MOBILE_BUILD.md`.
