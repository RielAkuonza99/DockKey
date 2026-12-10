import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowRight, Clock3, Download, Link2, Music2, Video } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { palette } from "../../theme/tokens";

const STEPS: { icon: typeof Video; title: string; detail: string }[] = [
  { icon: Link2, title: "Tempel tautan", detail: "Postingan atau Reels publik." },
  { icon: Video, title: "Video", detail: "Pilih resolusi yang tersedia." },
  { icon: Music2, title: "Lagu (MP3)", detail: "Pilih kualitas suara." },
  { icon: Download, title: "Simpan", detail: "Masuk langsung ke galeri." }
];

/** Instagram memakai alur downloader yang sama; tombol unduh aktif setelah jalur resmi tersedia. */
export default function InstagramToolScreen() {
  const router = useRouter();

  return (
    <Screen>
      <AppHeader title="Instagram" subtitle="Foto, video & audio publik" />

      <Card className="items-center py-7">
        <View className="h-16 w-16 items-center justify-center rounded-3xl" style={{ backgroundColor: "#FCE4ED" }}>
          <Clock3 color="#B0308A" size={30} />
        </View>
        <View className="mt-4 rounded-pill px-3 py-1" style={{ backgroundColor: "#FCE4ED" }}>
          <Text className="text-[10px] font-extrabold uppercase tracking-[2px]" style={{ color: "#B0308A" }}>
            Segera
          </Text>
        </View>
        <Text className="mt-3 text-center text-base font-extrabold text-light-text dark:text-dark-text">
          Masih disiapkan
        </Text>
        <Text className="mt-2 text-center text-[13px] leading-5 text-light-muted dark:text-dark-muted">
          Alur unduhan Instagram memakai struktur yang sama seperti TikTok dan YouTube. Tombol unduh aktif begitu ada
          jalur resmi tanpa melewati proteksi atau login.
        </Text>
      </Card>

      <Card className="mt-4">
        <Text className="text-[15px] font-extrabold text-light-text dark:text-dark-text">Alur yang disiapkan</Text>
        <View className="mt-3 gap-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <View key={step.title} className="flex-row items-start">
                <View className="h-9 w-9 items-center justify-center rounded-2xl" style={{ backgroundColor: "#FCE4ED" }}>
                  <Icon color="#B0308A" size={16} />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-[13px] font-extrabold text-light-text dark:text-dark-text">{step.title}</Text>
                  <Text className="mt-0.5 text-[12px] leading-5 text-light-muted dark:text-dark-muted">
                    {step.detail}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </Card>

      <Card className="mt-4 flex-row items-start">
        <Clock3 color={palette.amber} size={18} />
        <Text className="ml-3 flex-1 text-[12px] leading-5 text-light-muted dark:text-dark-muted">
          DockKey tidak menampilkan hasil palsu atau tombol yang seolah-olah berfungsi. Halaman ini hanya menjelaskan
          rencana fiturnya.
        </Text>
      </Card>

      <View className="mt-6">
        <PrimaryButton title="Lihat tool lain" icon={ArrowRight} onPress={() => router.replace("/tools" as never)} />
      </View>

      <Text className="mt-4 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Ikuti perkembangan DockKey lewat menu Feedback.
      </Text>
    </Screen>
  );
}
