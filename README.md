# DEMIURGE — Master Project

Demiurge is a tiny, weird, slightly horrifying virtual pet on Yama's Wheel of Life. Keep the baby demiurge pacified: rub it, offer it light, give it a pacifier, and sing to it. It grows anyway. Eventually it becomes a vast, amorphous mass of flesh, eyes, mouths, and tendrils; it bursts, the wheel turns, and it is reborn as an egg in the next realm.

The visual direction is deliberately **pixel art**: a low-resolution canvas, fixed palette, and nearest-neighbour scaling. The soundtrack and effects are synthesized in-browser with Web Audio; no external audio files or remote art assets are required.

## 1. What's in this master archive

This ZIP is the complete assembled **source project** for the web game and Capacitor mobile wrapper.

- React + TypeScript game interface and canvas loop.
- Game engine, realm progression, needs, lifecycle, and interaction logic.
- Pixel renderer and palette quantizer.
- Procedural audio effects and generative dream-pop soundtrack.
- Vite build configuration and Tailwind styling.
- Capacitor configuration for Android and iOS.
- Engine tests and development configuration.
- Step-by-step setup and mobile packaging instructions.

The Android and iOS native project folders are generated on your computer during setup. They are intentionally not pre-generated in this archive.

## 2. Game controls

| Input | Action |
|---|---|
| Mouse / finger drag | Rub the demiurge to raise Comfort |
| `1` | Offer light to raise Nourish |
| `2` | Give pacifier for deep calm and temporary reduction in swell |
| `3` | Sing a lullaby to raise Calm |

Neglect and unmet needs accelerate growth. The wheel eventually turns even with careful attention. Six realms cycle in order: Gods → Titans → Humans → Animals → Hungry Ghosts → Hells. Lifetime statistics are stored locally in the browser/device.

## 3. Requirements

- Node.js **22.13 or newer** (or Node 24+).
- pnpm **10 or newer**.
- Android: Android Studio and Android SDK.
- iOS: macOS and Xcode. Apple tooling is required to build, run, and sign an iOS app.

Check versions:

```sh
node --version
pnpm --version
```

## 4. First-time setup (all platforms)

1. Extract `Demiurge-Master-Project.zip`.
2. Open a terminal in the extracted `demiurge-project` folder (the folder containing `package.json`).
3. Install dependencies:

   ```sh
   pnpm install --no-frozen-lockfile
   ```

   The included lockfile originated from the earlier web project and predates the Capacitor packages. The first install is therefore allowed to refresh it.

4. Run the checks:

   ```sh
   pnpm typecheck
   pnpm lint
   pnpm test
   ```

5. Build the web app:

   ```sh
   pnpm build
   ```

6. Start the local development server when desired:

   ```sh
   pnpm dev
   ```

   Open the local URL printed by Vite (normally `http://localhost:3000`).

## 5. Build for Android

Do this on Windows, macOS, or Linux with Android Studio and the Android SDK installed.

1. Complete the first-time setup above.
2. Generate the Android native project:

   ```sh
   pnpm exec cap add android
   ```

   Run this only once for a fresh checkout. If an `android/` folder already exists, skip this step.

3. Build the web assets and copy them into the native project:

   ```sh
   pnpm build
   pnpm exec cap sync android
   ```

4. Open the project in Android Studio:

   ```sh
   pnpm exec cap open android
   ```

5. In Android Studio, allow Gradle to sync and install any SDK components it requests.
6. Select an emulator or connect an Android device with USB debugging enabled.
7. Press **Run** to install and test the app.
8. To create a distributable:
   - For local testing, use **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
   - For Google Play, use **Build > Generate Signed Bundle / APK** and create a signed Android App Bundle (AAB).

After changing the web game, repeat:

```sh
pnpm build
pnpm exec cap sync android
```

Then run again from Android Studio.

## 6. Build for iOS

This requires **macOS and Xcode**.

1. Complete the first-time setup above on your Mac.
2. Generate the iOS native project:

   ```sh
   pnpm exec cap add ios
   ```

   Run this only once for a fresh checkout. If an `ios/` folder already exists, skip this step.

3. Build the web assets and sync them into the iOS project:

   ```sh
   pnpm build
   pnpm exec cap sync ios
   ```

4. Open the project in Xcode:

   ```sh
   pnpm exec cap open ios
   ```

5. In Xcode, select the app target and configure **Signing & Capabilities** with your Apple Developer team.
6. Choose an iOS simulator or connected iPhone and press **Run**.
7. To distribute, create an Archive in Xcode and follow Apple's signing and App Store Connect upload workflow.

After changing the web game, repeat:

```sh
pnpm build
pnpm exec cap sync ios
```

Then rebuild from Xcode.

## 7. Useful commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Run local Vite development server |
| `pnpm typecheck` | TypeScript validation |
| `pnpm lint` | ESLint |
| `pnpm test` | Run Vitest tests |
| `pnpm build` | Create production web assets in `dist/` |
| `pnpm exec cap sync` | Sync web assets and native dependencies |
| `pnpm exec cap open android` | Open Android Studio project |
| `pnpm exec cap open ios` | Open Xcode project (macOS) |

## 8. Project layout

```text
demiurge-project/
├── src/
│   ├── components/
│   │   └── DemiurgeGame.tsx
│   ├── game/
│   │   ├── audio.ts
│   │   ├── engine.ts
│   │   ├── engine.test.ts
│   │   ├── pixel.ts
│   │   └── render.ts
│   ├── lib/
│   │   └── utils.ts
│   ├── main.tsx
│   ├── styles.css
│   └── test/
│       └── setup.ts
├── capacitor.config.ts
├── index.html
├── package.json
├── pnpm-lock.yaml
├── vite.config.ts
├── vitest.config.ts
├── tsconfig.json
├── MOBILE_BUILD.md
└── MASTER_INDEX.md
```

## 9. Important notes

- This archive contains source code, not a prebuilt APK, AAB, or IPA.
- Native `android/` and `ios/` folders are generated locally using Capacitor and are excluded from the ZIP.
- The first dependency installation must refresh the inherited lockfile because Capacitor was added after that lockfile was created.
- Audio starts after a user interaction to comply with browser and mobile autoplay restrictions.
- Test touch input, safe-area layout, audio, and frame rate on physical devices before release.
- App Store / Google Play signing, developer accounts, store listings, screenshots, privacy disclosures, and review submissions are separate release tasks.

## 10. Troubleshooting

**`pnpm` is not found**  
Install pnpm 10+ (Corepack is one option), reopen the terminal, and check `pnpm --version`.

**Node version error**  
Install Node.js 22.13+ or Node 24+, then reopen the terminal.

**Capacitor says the platform is missing**  
Run `pnpm exec cap add android` or, on macOS, `pnpm exec cap add ios` once. Then run `pnpm exec cap sync`.

**Changes do not appear in the native app**  
Run `pnpm build` followed by `pnpm exec cap sync android` or `pnpm exec cap sync ios`.

**iOS build tools are unavailable**  
iOS builds require macOS and Xcode; they cannot be built or signed on Windows or Linux.

For the expanded mobile workflow, see [MOBILE_BUILD.md](./MOBILE_BUILD.md).

## Open the included Android project in Android Studio

This master archive now includes an Android Studio wrapper in `android/`. On a computer with Node.js 22.13+ and Android Studio installed:

1. Extract the ZIP.
2. Open a terminal in the extracted `demiurge-project` folder.
3. Run `prepare-android.bat` on Windows, or `./prepare-android.sh` on macOS/Linux. These install JavaScript dependencies, build the game, and sync the web assets into the native Android wrapper.
4. Open the `demiurge-project/android` folder in Android Studio and allow Gradle sync. Use JDK 21 if prompted.
5. Select an emulator or connected phone and press Run.

The Android folder is a native project scaffold that references the Capacitor Android library installed in `node_modules`; run the preparation script before opening it. This archive does not contain a compiled APK. See `android/README_ANDROID_STUDIO.md` for details.
