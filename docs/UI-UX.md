# UI/UX DockKey 3.0.0

## Identitas visual

Palet utama tetap mengikuti DockKey 2.0.0:

| Peran | Warna |
|---|---|
| Coral (aksen, CTA) | `#F2705B` |
| Cream (permukaan terang) | `#FFF8EC` |
| Burgundy (teks aksen, panel gelap) | `#4E0D16` |
| Dark background | `#1A1418` |

Warna category tetap memakai token yang sudah ada di `theme/tokens.ts`. Tidak ada dependency animasi baru; semua micro-interaction memakai `Animated` dari React Native atau transisi CSS.

## Prinsip gerak

- **Mobile:** Jakub Krehel sebagai panduan utama (polish yang hampir tidak terlihat), Emil Kowalski sebagai pembatas frekuensi.
- **Landing:** Jakub untuk timing, Jhey Tompkins secara selektif untuk satu momen masuk hero, Emil untuk navigasi.
- Durasi interaksi sentuh 110–170 ms; transisi halaman 200–260 ms; masuk hero 420 ms sekali saat halaman dimuat.
- Hanya `transform`, `opacity`, dan `filter` yang dianimasikan.
- `prefers-reduced-motion` / `AccessibilityInfo.isReduceMotionEnabled()` menonaktifkan animasi secara langsung.
- Tidak ada loop, pulse, marquee, atau dekorasi bergerak.

## Home dan Tools

- Tool unggulan dipilih dari `features/usage/tool-usage-store.ts` (jumlah buka lokal). Jika belum ada riwayat, `select-featured-tool.ts` memakai rotasi harian yang deterministik.
- Tool dengan status `soon` tidak pernah bisa menjadi unggulan dan tidak mencatat pemakaian.
- Tools screen memiliki filter Semua/Aktif/Segera dan satu kartu unggulan lebar. Status Aktif, Maintenance, dan Segera dibedakan oleh warna, label, dan ikon.
- Semua teks kredensial, endpoint, dan detail implementasi dihapus dari halaman yang terlihat pengguna.

## Navigasi dan keluar

- `TopNav` memakai `router.replace()` agar berpindah tab tidak menumpuk stack.
- `ExitConfirmation` hanya muncul dari `BackHandler` di root layout ketika `canGoBack()` bernilai false dan tidak ada dialog lain yang terbuka.
- Navigasi normal antarhalaman memakai transisi Stack standar dan tidak memicu dialog konfirmasi.

## Versi, rilis, dan notifikasi

- `lib/app-version.ts` membaca `nativeAppVersion` / `nativeBuildVersion` dari metadata build, dengan fallback `expoConfig`. Tidak ada versi hardcode di banyak layar.
- `features/updates/release-notes.ts` adalah satu-satunya tempat catatan rilis untuk pengguna.
- Saat update EAS terdeteksi, `update-service.ts` mencatat rilis ke `release-history-store.ts` dan menandai `update-badge-store.ts`.
- Badge hanya aktif maksimal 5 hari sejak publish dan dihapus otomatis saat apply; Riwayat rilis tidak terpengaruh.

## Privasi

Halaman `settings/privacy.tsx` ditulis berdasarkan praktik yang benar-benar berlaku: riwayat lokal, input per-fitur yang dikirim ke penyedia layanan, HTTPS, tanpa akun, tanpa iklan, tanpa penjualan data, dan hak hapus data melalui Settings → Riwayat.
