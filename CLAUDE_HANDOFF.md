# DockKey 2.0.0 handoff

## Product definition
DockKey is an Android application for the AM API Service email-verification workflow. It features a curated catalog of tools with a unified branding identity (RillKU).

## Identity & Branding
- **Provider:** Riel Akuonza / RillKU.
- **Colors:** Coral primary (#F2705B), Warm Cream background, Burgundy/Green/Blue accents.
- **Visuals:** Rounded corners (24-30px), clean typography (Jakarta Sans fallback), custom mascot.
- **Assets:** Optimized PNGs (avatar, mascot, logo, splash) derived from SVGs via `@resvg/resvg-wasm`.

## Mobile Implementation (2.0.0)
- **Navigation:** Compact Top Bar with 3 destinations (Home, Tools, Settings).
- **Home:** Clean landing page highlighting Alight Motion Generator and Support links.
- **Tools:** Categorized grid of tools. Active: AM Generator. Soon: Media Downloaders, Convert, Preset, Document.
- **Settings:** Sub-screens for FAQ, Feedback, Theme (Light/Dark/System), History, About, Support.
- **Popup System:** Global `DialogHost` using `zustand` store for consistent non-native popups.
- **History:** Local-only storage (AsyncStorage) limited to 100 entries.
- **Optimization:** arm64-only APK, R8 minification, resource shrinking, optimized asset sizes.

## Backend Implementation
- **Vercel Functions:** Serverless API for `/generate` and `/verify`.
- **Security:** AM API key stored server-side only. No session tokens forwarded to APK.
- **Rate Limiting:** IP-based via Upstash Redis. Fails closed in production if Redis is missing.
- **Log Policy:** No payload logging. 12h retention recommended. No artificial keep-alive.

## Stack & Versions
- **Expo SDK 56** (Hermes V1).
- **React Native 0.85.3**.
- **TypeScript 6.0.3**.
- **NativeWind 4.2.7**.
- **Zustand 5.0.0**.

## Quality Checks
- `npm run check` (Backend tests 17/17, typecheck).
- `npx expo-doctor@1.20.0` (Pinned to avoid SDK 56 Hermes advisory).
- `npx tsc --noEmit` (Mobile typecheck pass).

## Known Constraints
- APK build requires `HOME=$TERMUX_HOME` and `gradleCommand` for arm64 optimization.
- npm cache issues in sandbox require `--package-lock-only` or `--ignore-scripts`.
- Vercel `outputDirectory: "public"` required for function-only deployments.
