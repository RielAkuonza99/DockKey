# Architecture

DockKey consists of an Android application, a server-side API, and the AM API Service provider.

## Request flow

```text
DockKey Android app
       |
       | HTTPS
       v
Vercel Functions (apps/api)
       |
       |-- Request validation (Zod)
       |-- IP rate limiting (Upstash Redis)
       |-- Provider adapter
       |-- Server-side credentials
       v
AM API Service
```

## Components

- `apps/mobile`: Expo and React Native Android application.
- `apps/api`: Vercel serverless API.
- `packages/contracts`: shared API contracts and types.

## API operations

- `GET /api/v1/health`: reports service health and non-sensitive configuration status.
- `POST /api/v1/generate`: requests a verification email.
- `POST /api/v1/verify`: submits the email address and copied magic link for verification.

The provider may return session tokens during verification. DockKey discards those tokens and returns only a normalized status and message.

## Data and security boundaries

- The mobile app is a public client and must not contain provider credentials.
- `AM_API_KEY` and other private configuration belong in the Vercel server environment.
- Upstash Redis provides distributed rate limiting for production deployments.
- Rate limiting reduces abuse; it is not user authentication.
- Email addresses and magic links are sent to the provider for the requested operation. The backend does not persist request emails.
- Request history is stored locally on the device and can be cleared by the user.

Deployment configuration is documented in [DEPLOYMENT.md](DEPLOYMENT.md). API details are in [API.md](API.md).