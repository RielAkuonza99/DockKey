import { HardDrive, LockKeyhole, ScanEye } from "lucide-react";

const points = [
  {
    icon: HardDrive,
    title: "Riwayat tetap di perangkat",
    body: "Aktivitas dan preferensi disimpan lokal. Kamu bisa menghapusnya dari menu Riwayat di aplikasi.",
  },
  {
    icon: LockKeyhole,
    title: "Tanpa kunci akses darimu",
    body: "DockKey tidak meminta kata sandi, token, atau kunci layanan. Koneksi memakai HTTPS.",
  },
  {
    icon: ScanEye,
    title: "Tanpa iklan dan penjualan data",
    body: "DockKey tidak memasang iklan dan tidak menjual data pribadi. Hak pengguna dijelaskan di aplikasi.",
  },
];

export default function Security() {
  return (
    <section id="keamanan" className="border-t border-line py-16 sm:py-20">
      <div className="container-x grid gap-10 lg:grid-cols-[0.38fr_0.62fr] lg:gap-16">
        <div>
          <p className="section-label">Privasi</p>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.035em]">
            Tetap sederhana, tetap punya batas.
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-soft">
            Kebijakan lengkap ada di halaman Privasi &amp; keamanan di dalam aplikasi.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-3 sm:gap-6">
          {points.map(({ icon: Icon, title, body }) => (
            <div key={title} className="border-t border-ink/20 pt-5">
              <Icon className="h-5 w-5 text-coral-deep" aria-hidden="true" />
              <h3 className="mt-4 font-display text-[17px] font-bold leading-6">{title}</h3>
              <p className="mt-2 text-[14px] leading-6 text-ink-soft">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
