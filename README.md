# DockKey

DockKey is an Android application for the AM Generator email-verification workflow. It helps users request a verification email and submit the received magic link for verification.

## Features

- Request a verification email using an email address.
- Submit the copied HTTPS magic link to complete verification.
- View local request history.
- Access tools and app preferences from a simple tab-based interface.
- Keep the AM API Service credential on the backend.

## How it works

1. Enter the email address.
2. Request a verification email.
3. Open the email and copy its verification link.
4. Return to DockKey and submit the link.

## Technology

- Android app: Expo, React Native, TypeScript, Expo Router, NativeWind
- API: Vercel Functions, Node.js, TypeScript
- Validation: Zod
- Rate limiting: Upstash Redis

## Releases

| Version | Build | Date | Expo SDK | APK size |
|---|---:|---|---|---:|
| 1.0.0 | 4 | Nov 29, 2026 · 11:31 AM | 56.0.0 | 33.02 MB |
| 2.0.0 | 5 | Nov 30, 2026 · 6:40 AM | 56.0.0 | 33.29 MB |

Developer: **Riel Akuonza**

Both build records reference commit [`5be6dfb`](https://github.com/RielAkuonza99/DockKey/commit/5be6dfb415946655c14f78baba10c2cb1b96a3a8).

### Changes recorded in that commit

- **Provider API:** Updated the AM API Service integration to use `/api/send-link` and `/api/verify-link`.
- **API key handling:** Moved the provider key to the `x-api-key` request header instead of sending it in the JSON body.
- **Error handling:** Improved handling of provider responses where the error field is a string.
- **Android build size:** Restricted the production APK build to ARM64 (`arm64-v8a`).
- **Release optimization:** Enabled R8 code minification and resource shrinking.
- **Dependencies:** Removed the unused `@tanstack/react-query` package.
- **Tests:** Updated backend tests to cover the revised provider request format.

The supplied release records show a 0.27 MB increase from build 4 to build 5. The commit reference provided for both builds is the same, so the available Git history does not establish additional code changes unique to build 5.

[Download APK releases](https://github.com/RielAkuonza99/DockKey/releases)

## Project status

DockKey 2.0.0 has passed the reported production audit:

- Mobile and API typecheck: passed
- Backend unit tests: 17/17 passed
- APK size: approximately 34 MB

These audit results were supplied separately and have not been rerun for this README update.

## Future development

Possible improvements for later versions:

- More detailed request-history controls.
- Clearer status and error guidance during verification.
- Additional utility tools related to the app's workflow.
- Accessibility and usability refinements.

These are planned ideas, not features currently available.

## Copyright

Copyright © 2026 RielAkuonza99. All rights reserved.

DockKey is proprietary software. Viewing this public repository does not grant permission to copy, modify, distribute, sell, or reuse the project without prior written permission from the copyright holder. Third-party components remain subject to their respective licenses.

See [LICENSE](LICENSE) for the project terms.
