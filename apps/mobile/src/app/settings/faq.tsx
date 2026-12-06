import { useEffect, useRef, useState } from "react";
import { Animated, Text, View } from "react-native";
import { ChevronDown } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { PressableScale } from "../../components/ui/PressableScale";
import { useReducedMotion } from "../../hooks/use-press-scale";
import { palette } from "../../theme/tokens";

const faqs = [
  {
    q: "Apa itu DockKey?",
    a: "DockKey adalah kumpulan tool praktis dari RillKU. Saat ini generator Alight Motion, YouTube, dan TikTok bisa dipakai. Tool lain ditandai Segera sampai benar-benar siap."
  },
  {
    q: "Bagaimana cara memakai Alight Motion Generator?",
    a: "Masukkan email pada halaman generator, lalu kirim email verifikasi. Buka pesan dari Alight Motion, salin seluruh tautan HTTPS yang diterima, dan tempelkan di DockKey untuk diproses."
  },
  {
    q: "Apakah DockKey menyimpan email saya?",
    a: "Riwayat permintaan disimpan lokal di perangkat ini dan bisa kamu hapus kapan saja. Baca Privasi & keamanan di Settings untuk detail lengkap."
  },
  {
    q: "Kenapa magic link gagal diverifikasi?",
    a: "Pastikan tautan disalin utuh dan diawali https://, belum kedaluwarsa, serta berasal dari email yang sama. Jika masih gagal, kirim ulang email verifikasi lalu coba lagi."
  },
  {
    q: "Apakah DockKey meminta kunci akses?",
    a: "Tidak. DockKey tidak pernah meminta kunci, token, atau data akses apa pun darimu."
  },
  {
    q: "Mengapa ada tool bertanda Segera?",
    a: "Tool tersebut belum aktif. DockKey sengaja tidak menampilkan hasil palsu; halaman Segera hanya menjelaskan rencana fitur sampai implementasinya selesai."
  },
  {
    q: "Bagaimana cara menghapus riwayat?",
    a: "Buka Settings → Riwayat, lalu tekan ikon tempat sampah di kanan atas. Konfirmasi akan muncul sebelum data dihapus permanen."
  },
  {
    q: "Bagaimana cara melaporkan bug atau memberi masukan?",
    a: "Buka Settings → Feedback. Kamu bisa mengirim email ke pengembang dengan template yang sudah disiapkan."
  }
];

function FaqItem({ item, expanded, onPress }: { item: (typeof faqs)[number]; expanded: boolean; onPress: () => void }) {
  const rotation = useRef(new Animated.Value(expanded ? 1 : 0)).current;
  const reduced = useReducedMotion();

  useEffect(() => {
    Animated.timing(rotation, {
      toValue: expanded ? 1 : 0,
      duration: reduced ? 0 : 180,
      useNativeDriver: true
    }).start();
  }, [expanded, reduced, rotation]);

  return (
    <Card className="p-0">
      <PressableScale
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={onPress}
        className="flex-row items-center px-4 py-4"
      >
        <Text className="flex-1 pr-3 text-sm font-extrabold text-light-text dark:text-dark-text">{item.q}</Text>
        <View className="h-8 w-8 items-center justify-center rounded-full" style={{ backgroundColor: palette.burgundySoft }}>
          <Animated.View style={{ transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] }) }] }}>
            <ChevronDown color={palette.burgundy} size={16} />
          </Animated.View>
        </View>
      </PressableScale>
      {expanded ? (
        <Text className="px-4 pb-4 text-sm leading-6 text-light-muted dark:text-dark-muted">{item.a}</Text>
      ) : null}
    </Card>
  );
}

export default function FaqScreen() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Screen>
      <AppHeader title="FAQ" subtitle="Pertanyaan yang sering diajukan" />
      <View className="gap-3">
        {faqs.map((item, index) => (
          <FaqItem
            key={item.q}
            item={item}
            expanded={open === index}
            onPress={() => setOpen(open === index ? null : index)}
          />
        ))}
      </View>
      <Text className="mt-6 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Belum menemukan jawaban? Kirim pertanyaan lewat Settings → Feedback.
      </Text>
    </Screen>
  );
}
