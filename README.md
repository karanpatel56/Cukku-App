# Cukku-App

Fast, lightweight, offline-first cooking assistant that helps you pick what to cook today from your available ingredients, separates **Pure Veg** & **Non-Veg** dishes, plans **Family Birthdays & Celebration Dinners** on a built-in calendar, calculates **calories, macros & portions**, and includes the **Cukku Voice** mini assistant.

## Quick Start (Web / Android PWA)

```bash
npm install
npm run test:core
npm run dev
```

Open `http://localhost:5173` (or install to your Android home screen via Chrome's **Install app** menu for offline PWA mode).

## Building the Android `.apk`

1. Build & sync the Capacitor Android project:
   ```bash
   npm run build
   cd client && npx cap sync android
   ```
2. **Option A — Android Studio:** Open `client/android` in Android Studio and click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
3. **Option B — Command Line (requires JDK 21 & Android SDK):**
   ```bash
   cd client/android
   ./gradlew assembleDebug
   ```
   The APK will be generated at `client/android/app/build/outputs/apk/debug/app-debug.apk`.
4. **Option C — GitHub Actions:** Push to `main` or trigger `.github/workflows/android-apk.yml` to build and download `cukku-debug-apk` automatically.
