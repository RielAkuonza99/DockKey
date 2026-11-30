<!--
  DockKey — public project README
  Copyright (c) 2026 RielAkuonza99. All rights reserved.
-->

<div align="center">

# 🔑 DockKey

### Your email. Your verification link. One simple flow.

A lightweight Android companion for the AM API Service **AM Generator** workflow.

[![Platform](https://img.shields.io/badge/platform-Android-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://www.android.com/)
[![Built with](https://img.shields.io/badge/built%20with-Expo%20%2B%20React%20Native-4630EB?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![Backend](https://img.shields.io/badge/backend-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![License](https://img.shields.io/badge/license-All%20Rights%20Reserved-8B5CF6?style=for-the-badge)](#-copyright--license)

**Designed for a focused experience. Built with a server-side provider integration.**

</div>

---

## ✦ What is DockKey?

**DockKey** is an Android application that provides a simple interface for the AM API Service AM Generator workflow.

Instead of handling provider credentials on the device, DockKey routes requests through a dedicated backend. The backend communicates with AM API Service and returns a safe result to the mobile app.

The experience is intentionally straightforward: enter an email, request a verification link, then paste the received HTTPS magic link back into DockKey to complete verification.

## ✨ Highlights

| | Capability | Description |
|---|---|---|
| 📱 | **Focused mobile experience** | A clean Android interface with simple three-tab navigation. |
| ✉️ | **Email-based flow** | Submit an email address to request a verification link. |
| 🔗 | **Magic-link verification** | Paste the HTTPS link received by email to continue verification. |
| 🛡️ | **Server-side credentials** | The AM API key stays in the backend environment and is not bundled into the APK. |
| ⚡ | **Lightweight delivery** | The production APK reported by the project audit is approximately 34 MB. |
| 🧩 | **Central or self-hosted backend** | The source supports the official DockKey backend and a separately deployed backend. |

## 🔄 How it works

<div align="center">

**01 — ENTER EMAIL**  
Provide an email address in DockKey.

↓

**02 — REQUEST LINK**  
DockKey sends a request to its backend.

↓

**03 — CHECK EMAIL**  
AM API Service sends the verification email.

↓

**04 — PASTE MAGIC LINK**  
Copy the HTTPS link from the email and paste it into DockKey.

↓

**05 — VERIFY**  
The backend processes the link and returns a safe status to the app.

</div>

## 🏗️ Architecture

DockKey separates the Android client from provider credentials and provider communication.

```text
┌──────────────────────────┐
│      DockKey Android     │
│       Expo / React       │
└────────────┬─────────────┘
             │ HTTPS
             ▼
┌──────────────────────────┐
│    DockKey API Backend   │
│     Vercel Functions     │
│                          │
│  • Request validation    │
│  • Rate limiting         │
│  • Provider integration  │
│  • Safe response output  │
└────────────┬─────────────┘
             │ x-api-key
             ▼
┌──────────────────────────┐
│      AM API Service      │
│       AM Generator       │
└──────────────────────────┘
```

### Technology

- **Mobile:** Expo, React Native, Expo Router, TypeScript
- **Backend:** Vercel Functions, Node.js, TypeScript
- **Validation:** Zod
- **Rate limiting:** Upstash Redis
- **Build & distribution:** EAS Build (Android APK)

## 📦 Project structure

```text
DockKey/
├── apps/
│   ├── mobile/          # Expo Android application
│   └── api/             # Vercel serverless API
├── packages/
│   └── contracts/       # Shared API contracts
├── docs/                # Project documentation
├── package.json         # Workspace scripts
└── package-lock.json
```

## 🚀 Getting started

DockKey is distributed as an Android application. The repository also contains the source code for the mobile client and backend.

### Download

When a public release is available, get the APK from the repository's **Releases** page:

[**Open DockKey Releases →**](https://github.com/RielAkuonza99/DockKey/releases)

### Run from source

Requirements:

- Node.js **20.19.0 or newer**
- npm
- Expo tooling for mobile development
- Vercel tooling and backend environment configuration for API development

Install dependencies from the repository root:

```bash
npm install
```

Start the mobile application:

```bash
npm run dev:mobile
```

Start the API locally:

```bash
npm run dev:api
```

Run the available project checks:

```bash
npm run check
```

The mobile app requires `EXPO_PUBLIC_API_BASE_URL` to point to a reachable DockKey backend. Backend credentials must be configured server-side; see the example environment files in `apps/mobile/` and `apps/api/`.

## 🔐 Security & privacy

Security is part of DockKey's architecture:

- The AM API Service key is configured only in the backend environment.
- Provider credentials must never be placed in Expo public variables or embedded in the APK.
- The backend sends the provider key through the `x-api-key` request header.
- Provider session-token fields are discarded; they are not forwarded to the mobile client.
- Production rate limiting uses Upstash Redis and is designed to fail closed when the required service is unavailable.
- Email addresses and request bodies are not persisted by the backend according to the current project documentation.
- Magic links are sensitive. Do not share them or include them in logs.

DockKey's behavior depends on the AM API Service provider. Availability and successful verification are subject to that service.

## 🧪 Project status

**DockKey 2.0.0 — production audit reported as PASSED.**

The following figures are reproduced from the project's supplied audit report; they are not a claim that this README update reran the tests or rebuilt the APK.

| Audit item | Reported result |
|---|---:|
| Mobile and API typecheck | Exit 0 |
| Backend unit tests | 17 / 17 passed |
| Total asset size | Approximately 164 KB |
| Final APK size | Approximately 34 MB |
| Navigation | 3 tabs |
| Credential scan | No source-code credential leak reported |
| Production build ID | `3696cda1-5309-4349-a0ea-7dbbfd03bd54` |

## 🧭 Development direction

DockKey is a completed application release with room for future development and refinement. The repository is maintained by its owner.

This project is **not published as an open-source contribution project**. It is presented publicly so people can understand the application and its purpose. Public visibility does not mean that the source code is free to reuse.

## © Copyright & license

**Copyright © 2026 RielAkuonza99. All rights reserved.**

DockKey, including its source code, application design, project structure, documentation, and original assets, is proprietary.

No permission is granted to copy, reproduce, modify, redistribute, publish, sublicense, sell, or commercially exploit this project or substantial portions of it without prior written permission from the copyright holder, except where applicable law expressly permits otherwise.

Viewing this public repository does not grant any license or ownership rights. Third-party libraries and services remain subject to their respective licenses and terms.

For permission requests, contact the repository owner through the GitHub profile:

[**RielAkuonza99 on GitHub**](https://github.com/RielAkuonza99)

---

<div align="center">

**DockKey** · A focused Android experience for the AM Generator workflow.

Made and maintained by **RielAkuonza99**.

</div>
