import { Linking, Pressable, Text, View } from "react-native";
import Constants from "expo-constants";
import { Bug, Mail, MessageSquare, Send } from "lucide-react-native";
import { formatAppVersion } from "../../lib/app-version";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { notifyError } from "../../components/feedback/dialog-store";
import { palette } from "../../theme/tokens";

const DEVELOPER_EMAIL = "rielakuonza3@gmail.com";

async function openMail(subject: string, body: string) {
  const url = `mailto:${DEVELOPER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) throw new Error("Aplikasi email tidak ditemukan.");
    await Linking.openURL(url);
  } catch {
    notifyError(
      "Email tidak bisa dibuka",
      `Pastikan ada aplikasi email di perangkat ini. Kamu juga bisa mengirim pesan ke ${DEVELOPER_EMAIL}.`
    );
  }
}

export default function FeedbackScreen() {
  const version = formatAppVersion();
  const signature = `\n\n---\nDockKey ${version}\nPerangkat: ${Constants.platform?.android?.version ?? "Android"}`;

  return (
    <Screen>
      <AppHeader title="Feedback" subtitle="Masukan dan laporan bug" />

      <Card>
        <View className="flex-row items-center">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-coralSoft">
            <MessageSquare color={palette.coral} size={19} />
          </View>
          <Text className="ml-3 flex-1 text-sm font-extrabold text-light-text dark:text-dark-text">
            Suaramu membantu DockKey
          </Text>
        </View>
        <Text className="mt-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
          Ceritakan ide tool baru, kendala yang kamu alami, atau saran tampilan. Feedback dikirim langsung ke email
          pengembang, tanpa akun dan tanpa formulir pihak ketiga.
        </Text>
      </Card>

      <Text className="mb-2 mt-6 px-1 text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
        Pilih jenis pesan
      </Text>

      <Pressable
        accessibilityRole="button"
        onPress={() =>
          void openMail(
            `Masukan DockKey ${version}`,
            `Halo Riel,\n\nAku ingin menyampaikan masukan untuk DockKey:\n\n` + signature
          )
        }
      >
        <Card className="flex-row items-center">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-blueSoft">
            <Mail color={palette.blue} size={20} />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">Kirim masukan</Text>
            <Text className="mt-0.5 text-xs text-light-muted dark:text-dark-muted">Ide fitur, saran, atau pujian</Text>
          </View>
          <Send color={palette.light.muted} size={17} />
        </Card>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() =>
          void openMail(
            `Laporan bug DockKey ${version}`,
            `Halo Riel,\n\nAku menemukan bug di DockKey.\n\nLangkah yang kulakukan:\n1. \n2. \n\nYang terjadi:\n\nYang kuharapkan:\n` +
              signature
          )
        }
      >
        <Card className="mt-3 flex-row items-center">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-coralSoft">
            <Bug color={palette.coral} size={20} />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">Laporkan bug</Text>
            <Text className="mt-0.5 text-xs text-light-muted dark:text-dark-muted">Bantu kami memperbaiki masalah</Text>
          </View>
          <Send color={palette.light.muted} size={17} />
        </Card>
      </Pressable>

      <Text className="mt-6 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Jangan sertakan tautan verifikasi, kata sandi, atau data sensitif lain dalam pesan. Email: {DEVELOPER_EMAIL}
      </Text>
    </Screen>
  );
}
