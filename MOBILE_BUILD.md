# Mobile Build Guide — Capacitor 9

Demiurge is a Vite + React web game packaged for native Android and iOS with Capacitor. Vite writes the web build to `dist/`, and Capacitor embeds that directory in the native app shell.

## Before you start

Install:

- Node.js 22.13+ (or 24+)
- pnpm 10+
- Android Studio + Android SDK for Android
- macOS + Xcode for iOS

Run all commands from the project root (the directory containing `package.json`).

## A. Install dependencies and verify the web project

```sh
pnpm install --no-frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Why `--no-frozen-lockfile`? The supplied pnpm lockfile was inherited from the web-only app and does not yet include the Capacitor 9 packages. The first install must update it. Commit the refreshed `pnpm-lock.yaml` with your project afterward.

## B. Android: create and run

1. Install Android Studio and the Android SDK from the Android Studio setup wizard.
2. Install project dependencies using section A.
3. Add the Android platform once:

   ```sh
   pnpm exec cap add android
   ```

4. Build and sync:

   ```sh
   pnpm build
   pnpm exec cap sync android
   ```

5. Open Android Studio:

   ```sh
   pnpm exec cap open android
   ```

6. Let Gradle finish syncing. Install any SDK or build components Android Studio requests.
7. Select an emulator or connect a device with USB debugging enabled.
8. Press **Run** in Android Studio.

### Android release output

- Debug APK: Android Studio **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
- Google Play: Android Studio **Build > Generate Signed Bundle / APK**, choose **Android App Bundle**, and follow the signing wizard.

Keep your signing key and passwords private and backed up. Do not commit them to source control.

### Android update cycle

For every web-code change:

```sh
pnpm build
pnpm exec cap sync android
```

Then rebuild / run from Android Studio.

## C. iOS: create and run

This section must be completed on a Mac with Xcode installed.

1. Install Xcode and open it once to complete first-run setup.
2. Install project dependencies using section A.
3. Add the iOS platform once:

   ```sh
   pnpm exec cap add ios
   ```

4. Build and sync:

   ```sh
   pnpm build
   pnpm exec cap sync ios
   ```

5. Open Xcode:

   ```sh
   pnpm exec cap open ios
   ```

6. Select the app target, then set your Apple Developer **Team** under **Signing & Capabilities**.
7. Select an iOS simulator or connected iPhone and press **Run**.
8. For distribution, create an Xcode Archive and use Apple's distribution / App Store Connect workflow.

### iOS update cycle

For every web-code change:

```sh
pnpm build
pnpm exec cap sync ios
```

Then rebuild from Xcode.

## D. Device testing checklist

- [ ] Game fills the screen correctly in portrait and landscape as intended.
- [ ] Touch-and-drag rubbing works and does not scroll the page.
- [ ] Action buttons are comfortable to tap.
- [ ] Sound begins after the first tap and mute/music controls work.
- [ ] The pixel art remains crisp on high-density displays.
- [ ] Safe areas / notches do not cover controls.
- [ ] Backgrounding and resuming behave acceptably.
- [ ] Performance and battery use are acceptable on a lower-end device.
- [ ] Lifetime stats persist after app restart.

## E. Common fixes

**Platform folder already exists**  
Do not run `cap add` again. Run `pnpm exec cap sync <platform>` instead.

**Native app shows old web content**  
Run `pnpm build` and then `pnpm exec cap sync <platform>`.

**Android Gradle sync fails**  
Open Android Studio, install the SDK/build tools requested by the error, and sync again. Confirm Android Studio is using a supported JDK.

**iOS signing error**  
Choose a valid Apple Developer team and unique bundle identifier in Xcode's Signing & Capabilities settings.

**No audio until tapping**  
This is expected on mobile browsers and WebViews. Audio contexts are started after a user gesture.

## F. What this guide does not do automatically

The source archive does not include generated native platform folders, signed packages, developer credentials, provisioning profiles, Play Console/App Store Connect configuration, or store submission. Those steps must be completed in Android Studio and Xcode using your own developer accounts.
