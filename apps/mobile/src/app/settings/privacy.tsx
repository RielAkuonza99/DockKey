import { Text, View } from "react-native";
import { Database, Eye, LockKeyhole, ShieldCheck, Trash2, UserRound } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { palette } from "../../theme/tokens";
import { useRouter } from "expo-router";

function Block({
  icon,
  color,
  title,
  paragraphs
}: {
  icon: React.ReactNode;
  color: string;
  title: string;
  paragraphs: string[];
}) {
  return (
    <Card className="mt-4">
      <View className="flex-row items-center">
        <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: color }}>
          {icon}
        </View>
        <Text className="ml-3 flex-1 text-sm font-extrabold text-light-text dark:text-dark-text">{title}</Text>
      </View>
      {paragraphs.map((text) => (
        <Text key={text} className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          {text}
        </Text>
      ))}
    </Card>
  );
}

export default function PrivacyScreen() {
  const router = useRouter();

  return (
    <Screen>
      <AppHeader title="Privasi & keamanan" subtitle="Kebijakan yang berlaku" />

      <Card>
        <Text className="text-sm leading-6 text-light-muted dark:text-dark-muted">
          Kebijakan ini menjelaskan data yang dipakai DockKey saat kamu menggunakan aplikasi. DockKey tidak memiliki
          akun pengguna, tidak menampilkan iklan, dan tidak menjual data pribadi.
        </Text>
      </Card>

      <Block
        icon={<Database color={palette.coral} size={19} />}
        color={palette.coralSoft}
        title="Data yang dikumpulkan"
        paragraphs={[
          "Di perangkat: riwayat aktivitas, preferensi tampilan, jumlah pemakaian tool, dan status pemberitahuan pembaruan. Data ini hanya untuk membuat aplikasi lebih nyaman dipakai.",
          "Saat kamu memakai fitur tertentu, DockKey mengirimkan input yang kamu berikan — seperti alamat email, tautan, atau gambar — agar hasilnya bisa dibuat. DockKey tidak meminta data yang tidak diperlukan untuk fitur tersebut."
        ]}
      />

      <Block
        icon={<Eye color={palette.blue} size={19} />}
        color={palette.blueSoft}
        title="Tujuan pemrosesan"
        paragraphs={[
          "Data dipakai untuk menjalankan perintahmu, menampilkan hasil, menyimpan riwayat di perangkat, dan menyesuaikan rekomendasi tool berdasarkan pemakaian lokal.",
          "Alamat IP dipakai secara sementara untuk pembatasan laju permintaan agar layanan tidak disalahgunakan."
        ]}
      />

      <Block
        icon={<LockKeyhole color={palette.green} size={19} />}
        color={palette.greenSoft}
        title="Penyimpanan dan keamanan"
        paragraphs={[
          "Riwayat dan preferensi disimpan di perangkatmu, bukan di akun cloud. Koneksi ke layanan DockKey memakai HTTPS.",
          "Kredensial layanan tidak pernah disimpan di aplikasi atau dibagikan ke pengguna. Data yang dikirim untuk suatu permintaan diproses untuk menghasilkan jawaban dan tidak dijadikan riwayat permanen di server."
        ]}
      />

      <Block
        icon={<UserRound color={palette.lavender} size={19} />}
        color={palette.lavenderSoft}
        title="Pembagian data"
        paragraphs={[
          "DockKey hanya meneruskan input yang diperlukan ke penyedia layanan yang menjalankan fitur yang kamu pilih. DockKey tidak menjual data dan tidak membagikannya untuk iklan."
        ]}
      />

      <Block
        icon={<Trash2 color={palette.burgundy} size={19} />}
        color={palette.burgundySoft}
        title="Hak kamu"
        paragraphs={[
          "Kamu bisa melihat dan menghapus riwayat aktivitas kapan saja lewat Settings → Riwayat. Menghapus aplikasi dari perangkat juga menghapus data lokalnya.",
          "Untuk pertanyaan atau permintaan terkait data, gunakan menu Settings → Feedback."
        ]}
      />

      <Block
        icon={<ShieldCheck color="#9A6A18" size={19} />}
        color={palette.amberSoft}
        title="Perubahan kebijakan"
        paragraphs={[
          "Jika kebijakan ini berubah, pembaruan akan disampaikan lewat aplikasi atau halaman resmi DockKey. Tanggal berlaku mengikuti versi aplikasi yang kamu pakai."
        ]}
      />
    </Screen>
  );
}
