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

## Download

Get the Android release from [GitHub Releases](https://github.com/RielAkuonza99/DockKey/releases).

## Project status

DockKey 2.0.0 has passed the reported production audit:

- Mobile and API typecheck: passed
- Backend unit tests: 17/17 passed
- APK size: approximately 34 MB

These figures are from the supplied audit report and have not been rerun for this documentation update.

## Future development

Possible future improvements, subject to prioritisation:

- More detailed request-history controls.
- Clearer status and error guidance during verification.
- Additional utility tools related to the app's workflow.
- Accessibility and usability refinements.

These are ideas for future releases, not features currently promised or available.

## Copyright

Copyright © 2026 RielAkuonza99. All rights reserved.

DockKey is proprietary software. Viewing this public repository does not grant permission to copy, modify, distribute, sell, or reuse the project without prior written permission from the copyright holder. Third-party components remain subject to their respective licenses.

See [LICENSE](LICENSE) for the project terms.