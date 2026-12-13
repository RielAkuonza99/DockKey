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
      <div className="container-x">
        <div className="mx-auto max-w-[44rem] text-center">
          <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[1.03] tracking-[-0.04em]">
            Tetap sederhana, tetap punya batas.
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-ink-soft">
            Kebijakan lengkap ada di halaman Privasi &amp; keamanan di dalam aplikasi.
          </p>
        </div>

        <div className="mt-11 grid gap-8 sm:grid-cols-3 sm:gap-6">
          {points.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-[24px] bg-paper-deep/70 p-6">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-paper text-coral-deep">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-6 font-display text-[18px] font-bold leading-6">{title}</h3>
              <p className="mt-2.5 text-[14.5px] leading-6 text-ink-soft">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
