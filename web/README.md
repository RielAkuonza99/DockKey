# DockKey Web

Situs resmi DockKey (dockkey.web.id) dan dashboard admin.

- `src/` — situs publik (React + Vite + Tailwind)
- `#/admin` — dashboard admin (login email OTP)
- `release.json` / `public/releases.json` — metadata rilis

## Development

```bash
npm install
npm run dev
```

## Environment (Vercel Project Settings)

| Variable | Wajib | Keterangan |
|---|---|---|
| `VITE_API_BASE_URL` | Ya | Origin backend, mis. `https://dockkeybackend.vercel.app` |
| `SITE_URL` | Opsional | Canonical site URL saat build |

Jangan menaruh API key, token, atau secret apa pun di variabel `VITE_*`: Vite menyisipkannya ke bundle publik. Autentikasi admin memakai cookie sesi dari backend.

## Build & deploy

```bash
npm run build     # menghasilkan dist/
```

Deploy sebagai project Vercel terpisah dari backend, dengan root directory `web/`.
