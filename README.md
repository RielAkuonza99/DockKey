# DockKey

DockKey is an Android app for the AM Generator workflow provided by AM API Service. It lets users request an email verification link and complete verification from the app.

## Features

- Request a verification link using an email address.
- Complete verification by pasting the received magic link.
- Three-tab navigation and a focused mobile interface.
- Provider credentials handled by the backend, not stored in the Android app.

## How it works

1. Enter an email address in DockKey.
2. Request a verification link.
3. Open the email and copy the verification link.
4. Paste the link into DockKey to continue.

## Technology

- **Mobile:** Expo, React Native, Expo Router, TypeScript
- **Backend:** Vercel Functions, Node.js, TypeScript
- **Validation:** Zod
- **Rate limiting:** Upstash Redis

## Download

[View available releases](https://github.com/RielAkuonza99/DockKey/releases)

## Project status

DockKey 2.0.0 has completed its reported production audit.

| Check | Reported result |
|---|---:|
| Mobile and API typecheck | Passed |
| Backend unit tests | 17/17 passed |
| APK size | Approximately 34 MB |

These results are from the project's audit report and have not been rerun as part of this README update.

## Copyright

Copyright © 2026 RielAkuonza99. All rights reserved.

DockKey is proprietary software. Public access to this repository does not grant permission to copy, modify, distribute, or use the project commercially without prior written permission from the copyright holder.

Third-party components remain subject to their respective licenses.
