import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";
import { AlertCircle, FileArchive, FileUp, RefreshCw, Share2, Sparkles } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { AppHeader } from "../../components/ui/AppHeader";
import { Card } from "../../components/ui/Card";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { notifyError, notifySuccess } from "../../components/feedback/dialog-store";
import { compressDocument, type CompressionLevel } from "../../lib/api";
import { cleanupFile, formatBytes, shareFile, writeBase64File } from "../../lib/media";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";
import type { File as ExpoFile } from "expo-file-system";

/**
 * Keep in sync with DOCUMENT_MAX_BYTES on the backend: the request body is
 * base64 JSON, so the platform limit caps the raw PDF at ~3 MB.
 */
const MAX_BYTES = 3 * 1024 * 1024;

type Picked = { uri: string; filename: string; size: number };
type Phase = "idle" | "reading" | "uploading" | "done";

const LEVELS: Array<{ key: CompressionLevel; label: string; hint: string }> = [
  { key: "low", label: "Ringan", hint: "Kualitas hampir sama" },
  { key: "recommended", label: "Seimbang", hint: "Disarankan" },
  { key: "extreme", label: "Maksimal", hint: "Ukuran terkecil" }
];

export default function DocumentCompressorScreen() {
  const c = useThemeColors();
  const [picked, setPicked] = useState<Picked | null>(null);
  const [level, setLevel] = useState<CompressionLevel>("recommended");
  const [phase, setPhase] = useState<Phase>("idle");
  const [resultFile, setResultFile] = useState<ExpoFile | null>(null);
  const [sizes, setSizes] = useState<{ inputBytes: number; outputBytes: number; provider: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const busy = phase === "reading" || phase === "uploading";

  async function pick() {
    if (busy) return;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
        multiple: false
      });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      cleanupFile(resultFile);
      setResultFile(null);
      setSizes(null);
      setError(null);
      setPhase("idle");
      setPicked({
        uri: asset.uri,
        filename: asset.name?.toLowerCase().endsWith(".pdf") ? asset.name : `${asset.name ?? "dokumen"}.pdf`,
        size: asset.size ?? 0
      });
    } catch {
      notifyError("Pemilih berkas tidak bisa dibuka", "Coba lagi, lalu pilih berkas PDF.");
    }
  }

  async function run() {
    if (!picked || busy) return;
    setError(null);
    setPhase("reading");
    try {
      const file = new File(picked.uri);
      const size = file.size > 0 ? file.size : picked.size;
      if (size > MAX_BYTES) {
        throw new Error(`PDF ${formatBytes(size)} melebihi batas ${formatBytes(MAX_BYTES)}. Pecah atau perkecil dulu.`);
      }
      const base64 = await file.base64();
      setPhase("uploading");
      const result = await compressDocument({ file: base64, filename: picked.filename, level });
      const output = await writeBase64File(
        result.data,
        "pdf",
        `${picked.filename.replace(/\.[^.]+$/, "") || "dokumen"}-kompres`
      );
      setResultFile(output);
      setSizes({ inputBytes: result.inputBytes, outputBytes: result.outputBytes, provider: result.provider });
      setPhase("done");
      const saved = result.inputBytes - result.outputBytes;
      notifySuccess(
        "Dokumen dikompres",
        saved > 0
          ? `Hemat ${formatBytes(saved)} (${Math.round((saved / result.inputBytes) * 100)}%).`
          : "Berkas sudah cukup optimal; hasil disimpan."
      );
    } catch (cause) {
      setPhase("idle");
      setError(cause instanceof Error ? cause.message : "Dokumen gagal diproses.");
    }
  }

  async function save() {
    if (!resultFile) return;
    try {
      await shareFile(resultFile, "application/pdf");
    } catch (cause) {
      notifyError("Tidak bisa menyimpan PDF", cause instanceof Error ? cause.message : "Coba lagi.");
    }
  }

  function reset() {
    if (busy) return;
    cleanupFile(resultFile);
    setResultFile(null);
    setPicked(null);
    setSizes(null);
    setError(null);
    setPhase("idle");
  }

  return (
    <Screen>
      <AppHeader title="Kompres Dokumen" subtitle="Perkecil ukuran PDF" />

      <View className="flex-row items-start rounded-hero bg-brand-coralSoft p-4">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/70">
          <FileArchive color={palette.coral} size={22} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-[15px] font-extrabold text-brand-burgundy">PDF lebih ringan, isi tetap utuh</Text>
          <Text className="mt-1 text-[11px] leading-5 text-[#7A4A44]">
            Diproses di server DockKey, lalu disimpan dari perangkatmu. Batas berkas {formatBytes(MAX_BYTES)}.
          </Text>
        </View>
      </View>

      <Card className="mt-4">
        {picked ? (
          <View>
            <Text numberOfLines={1} className="text-sm font-extrabold text-light-text dark:text-dark-text">
              {picked.filename}
            </Text>
            <Text className="mt-1 text-[11px] text-light-muted dark:text-dark-muted">
              {picked.size > 0 ? formatBytes(picked.size) : "Ukuran tidak diketahui"} · PDF
            </Text>
            <Pressable accessibilityRole="button" onPress={() => void pick()} disabled={busy} className="mt-2 flex-row items-center">
              <RefreshCw color={c.accent} size={13} />
              <Text className="ml-1.5 text-[11px] font-extrabold" style={{ color: c.accent }}>
                Ganti berkas
              </Text>
            </Pressable>
          </View>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => void pick()} className="items-center py-8">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-coralSoft">
              <FileUp color={palette.coral} size={28} />
            </View>
            <Text className="mt-3 text-sm font-extrabold text-light-text dark:text-dark-text">Pilih berkas PDF</Text>
            <Text className="mt-1 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
              Dokumen diambil dari penyimpanan perangkat. Tidak ada unggahan otomatis.
            </Text>
          </Pressable>
        )}

        <Text className="mt-4 text-[11px] font-extrabold uppercase tracking-wide text-light-muted dark:text-dark-muted">
          Tingkat kompresi
        </Text>
        <View className="mt-2 flex-row gap-2">
          {LEVELS.map((item) => {
            const active = level === item.key;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setLevel(item.key)}
                disabled={busy}
                className={
                  active
                    ? "flex-1 rounded-control border border-brand-coral bg-brand-coralSoft px-3 py-2"
                    : "flex-1 rounded-control border border-light-border px-3 py-2 dark:border-dark-border"
                }
              >
                <Text
                  className={
                    active
                      ? "text-[12px] font-extrabold text-brand-burgundy"
                      : "text-[12px] font-extrabold text-light-text dark:text-dark-text"
                  }
                >
                  {item.label}
                </Text>
                <Text className="mt-0.5 text-[10px] text-light-muted dark:text-dark-muted">{item.hint}</Text>
              </Pressable>
            );
          })}
        </View>

        {error ? (
          <View className="mt-3 flex-row items-start rounded-control bg-brand-coralSoft p-3">
            <AlertCircle color={palette.danger} size={16} />
            <Text className="ml-2 flex-1 text-[11px] leading-5 text-[#8C2F22]">{error}</Text>
          </View>
        ) : null}

        <View className="mt-4">
          <PrimaryButton
            title={phase === "reading" ? "Membaca berkas…" : phase === "uploading" ? "Mengompres PDF…" : "Kompres PDF"}
            onPress={() => void run()}
            loading={busy}
            disabled={!picked || busy}
            icon={Sparkles}
          />
        </View>
        <Text className="mt-2 text-center text-[10px] leading-4 text-light-muted dark:text-dark-muted">
          Berkas dikirim ke server DockKey dan diproses penyedia tepercaya. Kunci penyedia tidak pernah masuk ke aplikasi.
        </Text>
      </Card>

      {phase === "uploading" ? (
        <View className="mt-4 flex-row items-center justify-center rounded-card bg-brand-coralSoft p-4">
          <ActivityIndicator color={palette.coral} />
          <Text className="ml-3 flex-1 text-[11px] leading-5 text-[#7A4A44]">
            Mengompres dokumen bisa memakan beberapa detik. Jangan tutup halaman ini.
          </Text>
        </View>
      ) : null}

      {resultFile && sizes ? (
        <Card className="mt-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">Hasil kompres</Text>
            <Text className="text-[10px] font-bold text-light-muted dark:text-dark-muted">{sizes.provider}</Text>
          </View>
          <View className="mt-3 rounded-control bg-light-background p-3 dark:bg-dark-background">
            <Text className="text-[11px] text-light-muted dark:text-dark-muted">
              Sebelum {formatBytes(sizes.inputBytes)} → sesudah {formatBytes(sizes.outputBytes)}
            </Text>
            <Text className="mt-1 text-[11px] font-extrabold text-brand-green">
              {sizes.outputBytes < sizes.inputBytes
                ? `Hemat ${formatBytes(sizes.inputBytes - sizes.outputBytes)} (${Math.round(((sizes.inputBytes - sizes.outputBytes) / sizes.inputBytes) * 100)}%)`
                : "Ukuran hampir sama — berkas sudah optimal"}
            </Text>
          </View>
          <View className="mt-4 flex-row gap-2">
            <View className="flex-1">
              <PrimaryButton title="Simpan PDF" onPress={() => void save()} icon={Share2} />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mulai ulang"
              onPress={reset}
              className="h-[52px] w-[52px] items-center justify-center rounded-control border border-light-border dark:border-dark-border"
            >
              <RefreshCw color={c.muted} size={18} />
            </Pressable>
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}
