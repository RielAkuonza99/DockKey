# Android compatibility

DockKey 3.0.0 keeps the 2.0.0 visual identity while adding media downloads, document conversion, music, and preset lookup.

## Supported versions

| Item | Value |
|---|---|
| Minimum SDK | 28 (Android 9) |
| Target SDK | 35 (Android 15) |
| Compile SDK | 36 |
| React Native | 0.85.3 |
| Expo SDK | 56 |
| Architectures | `arm64-v8a`, `armeabi-v7a`, `x86_64` (separate builds) |

Android 16 / API 36 is used only for compilation. Runtime behavior targets API 35 so Android 15 behavior changes are applied while older devices remain supported.

## Build profiles

| Profile | ABI | Output |
|---|---|---|
| `production` | `arm64-v8a` | Release APK for modern devices |
| `production-armv7` | `armeabi-v7a` | Release APK for 32-bit devices |
| `preview` | `arm64-v8a` | Internal test APK |
| `preview-x86_64` | `x86_64` | Emulator APK |
| `development` | `arm64-v8a`, `x86_64` | Development client |

Separate ABI APKs are intentional. A universal APK with all native libraries is significantly larger and slower to install. Publish the correct APK per device, or use an AAB for store distribution later.

## Native dependencies added in 2.5.0

| Package | Purpose |
|---|---|
| `expo-image-picker` | Select an image for vectorization |
| `expo-image-manipulator` | Downscale large photos before upload |
| `expo-file-system` | Download media and write SVG files |
| `expo-media-library` | Save video/audio to the gallery |
| `expo-sharing` | Export SVG through the system share sheet |
| `expo-clipboard` | Paste a media URL |

All are Expo modules compatible with SDK 56 and do not require custom native code.

## Permissions

- Photo library read: selecting an image for vectorization.
- Media library write: saving downloaded video/audio.
- No camera, microphone, location, contacts, or background location permissions are requested.
- No `MANAGE_EXTERNAL_STORAGE`; media is saved through MediaStore.

## Performance notes

- The release build enables ProGuard/R8, resource shrinking, and minification.
- Media downloads stream directly to a cache file, then move to MediaStore; the app does not buffer whole videos in memory.
- Vectorization downscales images above 3 MB to at most 2000 px before upload.
- Downloads are cancelled with an `AbortSignal` when the user leaves or taps Cancel.
- Temporary cache files are deleted after saving or on unmount.

## Verification checklist

Test on at least:

- Android 9 / API 28 (armv7 build)
- Android 10 / API 29 (arm64 build)
- Android 13 / API 33 (notification/media permissions)
- Android 15 / API 35 (latest behavior changes)

Check:

1. Fresh install and upgrade over 2.0.0 with the same signing certificate.
2. Gallery picker and permission denial paths.
3. YouTube/TikTok resolve, cancel, download, and gallery save.
4. Vectorization with small PNG and large JPEG.
5. Dark/light theme, top navigation, and back handling.
6. Release check: banner/halaman Pembaruan membaca `/releases.json` (tanpa OTA).

## Notes

- Release builds require HTTPS API and worker origins.
- Local visual QA on Termux is limited by the NativeWind/lightningcss native binary; use an EAS APK or a physical device for final visual checks.
- DockKey 3.0 does not use OTA; updates ship as a new APK distributed from the DockKey site (`web/`).
