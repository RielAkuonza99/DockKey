import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ChevronDown } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { useThemeColors } from "../../theme/use-theme-colors";

const faqs = [
  {
    q: "Apa itu DockKey?",
    a: "DockKey adalah kumpulan tool praktis dari RillKU. Saat ini tool yang aktif adalah Alight Motion Generator; tool lain ditandai Segera Hadir sampai benar-benar siap dipakai."
  },
  {
    q: "Bagaimana cara memakai Alight Motion Generator?",
    a: "Masukkan email pada halaman generator, lalu kirim email verifikasi. Buka pesan dari Alight Motion, salin seluruh tautan HTTPS yang diterima, dan tempelkan di DockKey untuk diproses."
  },
  {
    q: "Apakah DockKey menyimpan email saya?",
    a: "Riwayat permintaan hanya disimpan lokal di perangkat ini dan bisa kamu hapus kapan saja. Backend DockKey tidak menyimpan isi permintaan setelah diproses."
  },
  {
    q: "Kenapa magic link gagal diverifikasi?",
    a: "Pastikan tautan disalin utuh dan diawali https://, belum kedaluwarsa, serta berasal dari email yang sama. Jika masih gagal, kirim ulang email verifikasi lalu coba lagi."
  },
  {
    q: "Apakah DockKey meminta API key?",
    a: "Tidak. DockKey tidak pernah meminta API key layanan. Kredensial hanya dikelola di sisi server dan tidak disertakan di aplikasi."
  },
  {
    q: "Mengapa ada tool bertanda Segera Hadir?",
    a: "Tool tersebut belum aktif. DockKey sengaja tidak menampilkan hasil palsu; halaman Segera Hadir hanya menjelaskan rencana fitur sampai implementasinya selesai."
  },
  {
    q: "Bagaimana cara menghapus riwayat?",
    a: "Buka Pengaturan → Riwayat, lalu tekan ikon tempat sampah di kanan atas. Konfirmasi akan muncul sebelum data dihapus permanen."
  },
  {
    q: "Bagaimana cara melaporkan bug atau memberi masukan?",
    a: "Buka Pengaturan → Feedback. Kamu bisa mengirim email ke pengembang dengan template yang sudah disiapkan."
  }
];

export default function FaqScreen() {
  const [open, setOpen] = useState<number | null>(0);
  const c = useThemeColors();

  return (
    <Screen>
      <AppHeader title="FAQ" subtitle="Pertanyaan yang sering diajukan" />

      <View className="gap-3">
        {faqs.map((item, index) => {
          const expanded = open === index;
          return (
            <Card key={item.q} padded={false}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => setOpen(expanded ? null : index)}
                className="flex-row items-center px-4 py-4"
              >
                <Text className="flex-1 pr-3 text-sm font-extrabold leading-5 text-light-text dark:text-dark-text">
                  {item.q}
                </Text>
                <View
                  className={`h-8 w-8 items-center justify-center rounded-full ${
                    expanded ? "bg-brand-accent" : "bg-brand-accent/10 dark:bg-brand-accent/15"
                  }`}
                >
                  <ChevronDown
                    color={expanded ? c.onAccent : c.accent}
                    size={16}
                    style={{ transform: [{ rotate: expanded ? "180deg" : "0deg" }] }}
                  />
                </View>
              </Pressable>
              {expanded ? (
                <Text className="px-4 pb-4 text-sm leading-6 text-light-muted dark:text-dark-muted">{item.a}</Text>
              ) : null}
            </Card>
          );
        })}
      </View>

      <Text className="mt-6 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Belum menemukan jawaban? Kirim pertanyaan lewat Pengaturan → Feedback.
      </Text>
    </Screen>
  );
}
