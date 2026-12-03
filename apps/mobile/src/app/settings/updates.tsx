import { ActivityIndicator, Text, View } from "react-native";
import Constants from "expo-constants";
import * as Updates from "expo-updates";
import {
  AlertTriangle,
  CheckCircle2,
  DownloadCloud,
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
import { applyDownloadedUpdate, checkAndDownloadUpdate, describeUpdateError } from "../../features/updates/update-service";
import { useThemeColors, withAlpha } from "../../theme/use-theme-colors";

function formatDateTime(value?: Date | null) {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(value);
  } catch {
    return value.toISOString();
  }
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-start justify-between py-2">
      <Text className="mr-3 text-xs text-light-muted dark:text-dark-muted">{label}</Text>
      <Text className="flex-1 text-right text-xs font-semibold leading-5 text-light-text dark:text-dark-text">
        {value}
      </Text>
    </View>
  );
}

function ProgressBar({ progress }: { progress: number | null }) {
  const pct = progress == null ? null : Math.round(progress * 100);
  return (
    <View className="mt-4 w-full">
      <View className="h-1.5 overflow-hidden rounded-pill bg-light-elevated dark:bg-dark-elevated">
        <View
          className="h-full rounded-pill bg-brand-accent"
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
        title: "OTA tidak tersedia",
        message:
          "Build ini berjalan di mode development atau Expo Go. Pembaruan OTA hanya aktif pada APK production atau preview."
      };
    case "checking":
      return { title: "Memeriksa pembaruan…", message: "Menghubungi server EAS Update." };
    case "available":
      return { title: "Pembaruan ditemukan", message: "Menyiapkan unduhan di latar belakang." };
    case "downloading":
      return {
        title: "Mengunduh pembaruan…",
        message:
          pct != null
            ? `${pct}% selesai. Kamu bisa tetap memakai DockKey.`
            : "Kamu bisa tetap memakai DockKey."
      };
    case "ready":
      return {
        title: "Pembaruan siap",
        message: "Terapkan sekarang untuk memakai versi terbaru. Aplikasi akan dimuat ulang."
      };
    case "upToDate":
      return { title: "Sudah versi terbaru", message: "Tidak ada pembaruan yang tersedia untuk build ini." };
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
  const version = Constants.expoConfig?.version ?? "2.0.0";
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
      <AppHeader title="Pembaruan" subtitle="OTA DockKey" />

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
        <Text className="mt-2 text-center text-sm leading-6 text-light-muted dark:text-dark-muted">
          {copy.message}
        </Text>
        {Updates.isEnabled && !Updates.isEmbeddedLaunch ? (
          <View className="mt-3 flex-row items-center rounded-pill bg-brand-accent/10 px-3 py-1">
            <View className="mr-1.5 h-1.5 w-1.5 rounded-full bg-brand-accent" />
            <Text className="text-[10px] font-extrabold uppercase tracking-[1.5px] text-brand-accentInk dark:text-brand-accent">
              Berjalan dari OTA
            </Text>
          </View>
        ) : null}
        {status.phase === "downloading" ? <ProgressBar progress={status.progress} /> : null}
        {status.phase === "ready" ? (
          <View className="mt-5 w-full">
            <PrimaryButton title="Terapkan sekarang" icon={Sparkles} onPress={confirmApply} />
          </View>
        ) : null}
      </Card>

      <Card className="mt-4">
        <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">Detail build</Text>
        <View className="mt-2">
          <DetailRow label="Versi aplikasi" value={version} />
          <DetailRow label="Runtime" value={Updates.runtimeVersion ?? "—"} />
          <DetailRow label="Channel" value={Updates.channel ?? "Tidak ada (dev)"} />
          <DetailRow label="Update aktif" value={Updates.updateId ?? "Bundle bawaan APK"} />
          <DetailRow label="Waktu publish" value={formatDateTime(Updates.createdAt)} />
          <DetailRow
            label="Jenis launch"
            value={Updates.isEmbeddedLaunch ? "Bundle bawaan APK" : "Update OTA"}
          />
          <DetailRow
            label="Cek terakhir"
            value={formatDateTime(status.lastCheckForUpdateTimeSinceRestart)}
          />
        </View>
      </Card>

      <View className="mt-5">
        <PrimaryButton
          title="Periksa pembaruan"
          icon={RefreshCw}
          loading={busy}
          disabled={status.phase === "disabled"}
          onPress={() => void checkAndDownloadUpdate()}
        />
      </View>

      <Card className="mt-4">
        <View className="flex-row items-center">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-accent/10">
            <Info color={c.accent} size={19} />
          </View>
          <Text className="ml-3 text-sm font-extrabold text-light-text dark:text-dark-text">
            Tentang pembaruan OTA
          </Text>
        </View>
        <Text className="mt-3 text-xs leading-5 text-light-muted dark:text-dark-muted">
          Pembaruan OTA hanya mengubah tampilan dan logika aplikasi. Perubahan native seperti modul baru, izin,
          SDK, ikon, atau splash tetap memerlukan APK baru.
        </Text>
        <Text className="mt-2 text-xs leading-5 text-light-muted dark:text-dark-muted">
          Pembaruan diunduh dari server EAS resmi dan hanya diterima jika runtime-nya cocok. Aplikasi tidak akan
          dimuat ulang tanpa persetujuanmu.
        </Text>
      </Card>

      {Updates.isEmergencyLaunch ? (
        <Card className="mt-4">
          <Text className="text-sm font-extrabold" style={{ color: c.warning }}>
            Mode pemulihan
          </Text>
          <Text className="mt-2 text-xs leading-5 text-light-muted dark:text-dark-muted">
            DockKey sempat gagal memuat update terakhir dan kembali ke bundle bawaan.{" "}
            {Updates.emergencyLaunchReason ?? ""}
          </Text>
        </Card>
      ) : null}
    </Screen>
  );
}
