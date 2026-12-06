import { ActivityIndicator, Text, View } from "react-native";
import * as Updates from "expo-updates";
import {
  AlertTriangle,
  CheckCircle2,
  DownloadCloud,
  History,
  Info,
  RefreshCw,
  Sparkles,
  type LucideIcon
} from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { confirmDialog } from "../../components/feedback/dialog-store";
import { useUpdateStatus, type UpdatePhase } from "../../features/updates/use-update-status";
import { applyDownloadedUpdate, checkForUpdatePrompt, describeUpdateError } from "../../features/updates/update-service";
import { useReleaseHistoryStore } from "../../features/updates/release-history-store";
import { useRecentUpdateBadge } from "../../features/updates/use-recent-update-badge";
import { UPDATE_BADGE_DAYS } from "../../features/updates/update-badge-store";
import { formatAppVersion } from "../../lib/app-version";
import { useThemeColors, withAlpha } from "../../theme/use-theme-colors";

function formatDateTime(value: number | null | undefined) {
  if (!value || !Number.isFinite(value)) return "Waktu tidak tercatat";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(value));
  } catch {
    return "Waktu tidak tercatat";
  }
}

function ProgressBar({ progress }: { progress: number | null }) {
  const pct = progress == null ? null : Math.round(progress * 100);
  return (
    <View className="mt-4 w-full">
      <View className="h-1.5 overflow-hidden rounded-pill bg-light-elevated dark:bg-dark-elevated">
        <View
          className="h-full rounded-pill bg-brand-coral"
          style={{ width: `${Math.max(4, Math.min(100, pct ?? 8))}%` }}
        />
      </View>
      <Text className="mt-1.5 text-center text-[10px] font-semibold text-light-muted dark:text-dark-muted">
        {pct != null ? `${pct}%` : "Menyiapkan…"}
      </Text>
    </View>
  );
}

const phaseMeta: Record<
  UpdatePhase,
  { icon: LucideIcon; tone: "accent" | "success" | "danger" | "info" | "muted" }
> = {
  disabled: { icon: Info, tone: "muted" },
  idle: { icon: RefreshCw, tone: "accent" },
  checking: { icon: RefreshCw, tone: "info" },
  available: { icon: DownloadCloud, tone: "accent" },
  downloading: { icon: DownloadCloud, tone: "accent" },
  ready: { icon: Sparkles, tone: "success" },
  upToDate: { icon: CheckCircle2, tone: "success" },
  error: { icon: AlertTriangle, tone: "danger" },
  restarting: { icon: RefreshCw, tone: "accent" }
};

function statusCopy(phase: UpdatePhase, progress: number | null, error: Error | null) {
  const pct = progress == null ? null : Math.round(progress * 100);
  switch (phase) {
    case "disabled":
      return {
        title: "Pembaruan tidak tersedia",
        message: "Pembaruan otomatis hanya aktif pada aplikasi yang dipasang dari APK resmi."
      };
    case "checking":
      return { title: "Memeriksa pembaruan…", message: "Menghubungi server pembaruan DockKey." };
    case "available":
      return { title: "Pembaruan ditemukan", message: "Menyiapkan unduhan di latar belakang." };
    case "downloading":
      return {
        title: "Mengunduh pembaruan…",
        message: pct != null ? `${pct}% selesai. Kamu bisa tetap memakai DockKey.` : "Kamu bisa tetap memakai DockKey."
      };
    case "ready":
      return {
        title: "Pembaruan siap",
        message: "Terapkan sekarang untuk memakai versi terbaru. Aplikasi akan dimuat ulang."
      };
    case "upToDate":
      return { title: "Sudah versi terbaru", message: "Tidak ada pembaruan yang tersedia saat ini." };
    case "error":
      return { title: "Pembaruan gagal", message: describeUpdateError(error) };
    case "restarting":
      return { title: "Memuat ulang…", message: "DockKey sedang menerapkan pembaruan." };
    default:
      return {
        title: "Siap memeriksa",
        message: "Ketuk Periksa pembaruan untuk melihat apakah ada versi terbaru."
      };
  }
}

export default function UpdatesScreen() {
  const c = useThemeColors();
  const status = useUpdateStatus();
  const history = useReleaseHistoryStore((state) => state.items);
  const badge = useRecentUpdateBadge();
  const meta = phaseMeta[status.phase];
  const Icon = meta.icon;
  const tone =
    meta.tone === "success"
      ? c.success
      : meta.tone === "danger"
        ? c.danger
        : meta.tone === "info"
          ? c.info
          : meta.tone === "muted"
            ? c.muted
            : c.accent;
  const fill = meta.tone === "accent" ? c.accentFill : tone;
  const copy = statusCopy(status.phase, status.progress, status.error);
  const busy = status.phase === "checking" || status.phase === "downloading";

  function confirmApply() {
    confirmDialog({
      title: "Terapkan pembaruan?",
      message:
        "DockKey akan dimuat ulang sebentar untuk memakai versi terbaru. Simpan dulu pekerjaan yang sedang berjalan.",
      confirmLabel: "Terapkan",
      cancelLabel: "Nanti",
      onConfirm: applyDownloadedUpdate
    });
  }

  return (
    <Screen>
      <AppHeader title="Pembaruan" subtitle="Riwayat rilis DockKey" />

      <Card className="items-center py-7">
        <View
          className="h-16 w-16 items-center justify-center rounded-3xl"
          style={{ backgroundColor: withAlpha(fill, "1F") }}
        >
          {busy ? <ActivityIndicator color={tone} /> : <Icon color={tone} size={30} />}
        </View>
        <Text className="mt-4 text-center text-xl font-extrabold text-light-text dark:text-dark-text">
          {copy.title}
        </Text>
        <Text className="mt-2 text-center text-sm leading-6 text-light-muted dark:text-dark-muted">{copy.message}</Text>
        {badge ? (
          <Text className="mt-3 text-[11px] font-bold text-brand-coral">Pembaruan baru: {badge.title}</Text>
        ) : null}
        {status.phase === "downloading" ? <ProgressBar progress={status.progress} /> : null}
        {status.phase === "ready" ? (
          <View className="mt-5 w-full">
            <PrimaryButton title="Terapkan sekarang" icon={Sparkles} onPress={confirmApply} />
          </View>
        ) : null}
      </Card>

      <Card className="mt-4">
        <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">Versi terpasang</Text>
        <Text className="mt-2 text-2xl font-extrabold text-brand-coral">{formatAppVersion()}</Text>
        <Text className="mt-1 text-xs leading-5 text-light-muted dark:text-dark-muted">
          Versi dan build dibaca langsung dari metadata aplikasi.
        </Text>
      </Card>

      <View className="mt-5">
        <PrimaryButton
          title="Periksa pembaruan"
          icon={RefreshCw}
          loading={busy}
          disabled={status.phase === "disabled"}
          onPress={() => void checkForUpdatePrompt()}
        />
      </View>

      <View className="mt-7 flex-row items-center justify-between">
        <Text className="text-lg font-extrabold text-light-text dark:text-dark-text">Riwayat rilis</Text>
        <History color={c.muted} size={18} />
      </View>
      <Text className="mt-1 text-xs leading-5 text-light-muted dark:text-dark-muted">
        Pemberitahuan tampil maksimal {UPDATE_BADGE_DAYS} hari sejak rilis. Catatan di bawah tetap tersimpan.
      </Text>

      {history.length === 0 ? (
        <Card className="mt-4">
          <Text className="text-sm leading-6 text-light-muted dark:text-dark-muted">
            Belum ada catatan rilis yang tercatat. Pembaruan baru akan muncul di sini setelah terdeteksi.
          </Text>
        </Card>
      ) : (
        history.map((item) => (
          <Card key={item.id} className="mt-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">{item.title}</Text>
              <Text className="ml-3 text-[11px] font-bold text-brand-coral">{item.version}</Text>
            </View>
            <Text className="mt-1 text-[11px] text-light-muted dark:text-dark-muted">
              {formatDateTime(item.publishedAt ?? item.recordedAt)}
            </Text>
            <View className="mt-3">
              {item.notes.map((note) => (
                <View key={note} className="mt-1.5 flex-row">
                  <Text className="mr-2 text-brand-coral">•</Text>
                  <Text className="flex-1 text-xs leading-5 text-light-muted dark:text-dark-muted">{note}</Text>
                </View>
              ))}
            </View>
          </Card>
        ))
      )}

      <Card className="mt-5">
        <View className="flex-row items-center">
          <View className="h-10 w-10 items-center justify-center rounded-2xl" style={{ backgroundColor: withAlpha(c.accent, "1F") }}>
            <Info color={c.accent} size={19} />
          </View>
          <Text className="ml-3 flex-1 text-sm font-extrabold text-light-text dark:text-dark-text">
            Tentang pembaruan
          </Text>
        </View>
        <Text className="mt-3 text-xs leading-5 text-light-muted dark:text-dark-muted">
          Pembaruan dapat mengubah tampilan dan logika aplikasi tanpa memasang APK baru. Perubahan yang menyangkut
          sistem perangkat tetap memerlukan APK terbaru.
        </Text>
        <Text className="mt-2 text-xs leading-5 text-light-muted dark:text-dark-muted">
          Pembaruan diunduh dari server resmi dan hanya dipakai jika cocok dengan aplikasi yang terpasang. Aplikasi
          tidak akan dimuat ulang tanpa persetujuanmu.
        </Text>
      </Card>

      {Updates.isEmergencyLaunch ? (
        <Card className="mt-4">
          <Text className="text-sm font-extrabold" style={{ color: c.warning }}>
            Mode pemulihan
          </Text>
          <Text className="mt-2 text-xs leading-5 text-light-muted dark:text-dark-muted">
            DockKey sempat kembali ke versi bawaan setelah pembaruan tidak dapat dipakai. Kamu bisa memeriksa
            pembaruan lagi saat koneksi stabil.
          </Text>
        </Card>
      ) : null}
    </Screen>
  );
}
