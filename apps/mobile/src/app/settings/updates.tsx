import { ActivityIndicator, Linking, Text, View } from "react-native";
import { AlertCircle, DownloadCloud, ExternalLink, RefreshCw, ShieldCheck } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { notifyError } from "../../components/feedback/dialog-store";
import { formatAppVersion } from "../../lib/app-version";
import { palette } from "../../theme/tokens";
import { downloadPageUrl, isUpdateAvailable } from "../../features/releases/release-client";
import { useReleaseStore } from "../../features/releases/release-store";
import { notesForVersion } from "../../features/updates/release-notes";

function formatPublished(iso: string) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

export default function UpdatesScreen() {
  const latest = useReleaseStore((state) => state.latest);
  const loading = useReleaseStore((state) => state.loading);
  const error = useReleaseStore((state) => state.error);
  const refresh = useReleaseStore((state) => state.refresh);

  const updateAvailable = latest ? isUpdateAvailable(latest) : false;
  const changelog = latest?.notes?.trim() || (latest ? notesForVersion(latest.apkVersion).notes.join("\n") : "");
  const published = latest ? formatPublished(latest.publishedAt) : null;

  async function openDownload() {
    try {
      const supported = await Linking.canOpenURL(downloadPageUrl());
      if (!supported) throw new Error("Tautan tidak dapat dibuka.");
      await Linking.openURL(downloadPageUrl());
    } catch {
      notifyError("Tidak bisa membuka web", "Periksa koneksi internet lalu coba lagi.");
    }
  }

  return (
    <Screen>
      <AppHeader title="Pembaruan" subtitle="Diperiksa dari situs resmi DockKey" />

      <Card>
        <Text className="text-[15px] font-extrabold text-light-text dark:text-dark-text">Versi terpasang</Text>
        <Text className="mt-2 text-2xl font-extrabold text-brand-coral">{formatAppVersion()}</Text>
        <Text className="mt-1 text-xs leading-5 text-light-muted dark:text-dark-muted">
          Versi dan build dibaca langsung dari metadata aplikasi.
        </Text>
      </Card>

      <Card className="mt-4">
        <View className="flex-row items-center">
          <DownloadCloud color={palette.coral} size={18} />
          <Text className="ml-2 flex-1 text-[15px] font-extrabold text-light-text dark:text-dark-text">Versi terbaru</Text>
          {updateAvailable ? (
            <View className="rounded-pill bg-brand-coralSoft px-2.5 py-1">
              <Text className="text-[9px] font-extrabold uppercase tracking-wide text-brand-burgundy">
                {latest?.mandatory ? "Wajib" : "Tersedia"}
              </Text>
            </View>
          ) : latest ? (
            <View className="rounded-pill bg-brand-greenSoft px-2.5 py-1">
              <Text className="text-[9px] font-extrabold uppercase tracking-wide text-[#1F6B5C]">Terbaru</Text>
            </View>
          ) : null}
        </View>

        {loading && !latest ? (
          <View className="mt-4 flex-row items-center">
            <ActivityIndicator color={palette.coral} />
            <Text className="ml-3 text-xs text-light-muted dark:text-dark-muted">Memeriksa server rilis…</Text>
          </View>
        ) : null}

        {error ? (
          <View className="mt-3 flex-row items-start rounded-control bg-brand-coralSoft p-3">
            <AlertCircle color={palette.danger} size={16} />
            <Text className="ml-2 flex-1 text-[11px] leading-5 text-[#8C2F22]">{error}</Text>
          </View>
        ) : null}

        {latest ? (
          <View className="mt-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-extrabold text-light-text dark:text-dark-text">
                v{latest.apkVersion}
              </Text>
              <Text className="text-[11px] font-semibold text-light-muted dark:text-dark-muted">
                build {latest.apkBuild}
              </Text>
            </View>
            <Text className="mt-1 text-[11px] text-light-muted dark:text-dark-muted">
              {latest.apkSize ? `${latest.apkSize}` : "Ukuran tidak diketahui"}
              {published ? ` · ${published}` : ""}
              {latest.minSdk ? ` · minSDK ${latest.minSdk}` : ""}
            </Text>
            {changelog ? (
              <View className="mt-3 rounded-control bg-light-background p-3 dark:bg-dark-background">
                <Text className="text-[11px] font-extrabold uppercase tracking-wide text-light-muted dark:text-dark-muted">
                  Changelog
                </Text>
                {changelog.split("\n").filter(Boolean).map((line, index) => (
                  <Text
                    key={`${index}-${line.slice(0, 12)}`}
                    className="mt-1 text-[11.5px] leading-5 text-light-muted dark:text-dark-muted"
                  >
                    · {line}
                  </Text>
                ))}
              </View>
            ) : null}
            <View className="mt-4">
              <PrimaryButton
                title={updateAvailable ? "Unduh versi terbaru" : "Buka halaman unduh"}
                icon={ExternalLink}
                onPress={() => void openDownload()}
              />
            </View>
          </View>
        ) : null}

        <View className="mt-4">
          <PrimaryButton
            title={loading ? "Memeriksa…" : "Periksa pembaruan"}
            loading={loading}
            icon={RefreshCw}
            onPress={() => void refresh({ force: true })}
          />
        </View>
      </Card>

      <Card className="mt-4">
        <View className="flex-row items-center">
          <ShieldCheck color={palette.coral} size={18} />
          <Text className="ml-2 flex-1 text-sm font-extrabold text-light-text dark:text-dark-text">
            Kenapa lewat web?
          </Text>
        </View>
        <Text className="mt-3 text-xs leading-5 text-light-muted dark:text-dark-muted">
          Aplikasi hanya memeriksa metadata versi dari situs resmi dan menampilkan tautan unduh. Tidak ada unduhan
          atau pemuatan ulang otomatis, sehingga kamu selalu memakai APK resmi yang utuh.
        </Text>
      </Card>

      <Text className="mt-6 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Halaman unduhan dikelola langsung oleh RillKU di dockkey.web.id.
      </Text>
    </Screen>
  );
}
