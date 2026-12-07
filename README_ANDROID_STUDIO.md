# Demiurge Android Studio project

This folder is the native Android wrapper for the Demiurge Capacitor app. It is checked in as a project scaffold; the Capacitor Android library is supplied by `node_modules` after dependencies are installed.

## One-time setup (from the project root)

1. Install Node.js 22.13+ and Android Studio with Android SDK Platform 36.
2. Run `npm install`.
3. Run `npm run android:prepare` (builds the web game and copies it into the Android app through Capacitor).
4. Open this `android` folder in Android Studio and allow Gradle sync.

If Gradle asks for a JDK, select JDK 21. Android Studio may download the Android Gradle Plugin/Gradle components on first sync.

## Run

Choose an emulator or connected Android device, then press Run in Android Studio.

## After changing the game

From the project root, run `npm run android:prepare`, then return to Android Studio and run again.

This archive contains source and the native wrapper scaffold, not a prebuilt APK. A successful local build still depends on your Android SDK, Gradle downloads, and installed dependencies.
