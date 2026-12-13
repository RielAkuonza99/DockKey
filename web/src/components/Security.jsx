import { HardDrive, LockKeyhole, ScanEye } from "lucide-react";

const points = [
  {
    icon: HardDrive,
    title: "Riwayat tetap di perangkat",
    body: "Aktivitas disimpan lokal dan bisa dihapus dari menu Riwayat.",
  },
  {
    icon: LockKeyhole,
    title: "Tanpa kunci akses darimu",
    body: "DockKey tidak meminta kata sandi atau token. Koneksi memakai HTTPS.",
  },
  {
    icon: ScanEye,
    title: "Tanpa iklan, tanpa jual data",
    body: "Tidak ada iklan dan tidak ada penjualan data pribadi.",
  },
];

export default function Security() {
  return (
    <section id="keamanan" className="py-8 sm:py-10">
      <div className="container-x">
        <div className="rounded-[28px] border border-line bg-paper-deep/50 p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
            <div>
              <h2 className="max-w-[16ch] font-display text-[clamp(1.7rem,3vw,2.4rem)] font-extrabold leading-[1.06] tracking-[-0.035em]">
                Tetap sederhana, tetap punya batas.
              </h2>
              <p className="mt-3 max-w-[34ch] text-[15px] leading-7 text-ink-soft">
                Kebijakan lengkap ada di halaman Privasi &amp; keamanan di dalam aplikasi.
              </p>
            </div>

            <ul className="divide-y divide-ink/10 self-center">
              {points.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-paper text-coral-deep">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-[16px] font-bold leading-6">{title}</h3>
                    <p className="mt-1 text-[14px] leading-6 text-ink-soft">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
