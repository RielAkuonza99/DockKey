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
import {
  compressDocument,
  convertDocument,
  type CompressionLevel,
  type ConversionId
} from "../../lib/api";
import { cleanupFile, formatBytes, shareFile, writeBase64File } from "../../lib/media";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";
import type { File as ExpoFile } from "expo-file-system";

/**
 * Keep in sync with DOCUMENT_MAX_BYTES on the backend: the request body is
 * base64 JSON, so the platform limit caps the raw file at ~3 MB.
 */
const MAX_BYTES = 3 * 1024 * 1024;

type Picked = { uri: string; filename: string; size: number; extension: string };
type Phase = "idle" | "reading" | "uploading" | "done";
type Mode = "convert" | "compress";

const MIME: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ppt: "application/vnd.ms-powerpoint",
  jpg: "image/jpeg",
  png: "image/png",
  zip: "application/zip"
};

const WORD = [MIME.docx, MIME.doc];
const EXCEL = [MIME.xlsx, MIME.xls];
const POWERPOINT = [MIME.pptx, MIME.ppt];
const IMAGE = [MIME.jpg, MIME.png];

const CONVERSIONS: Array<{
  id: ConversionId;
  title: string;
  detail: string;
  extensions: string[];
  accept: string[];
}> = [
  { id: "pdf-to-word", title: "PDF → Word", detail: "Hasil .docx bisa diedit", extensions: ["pdf"], accept: [MIME.pdf] },
  { id: "word-to-pdf", title: "Word → PDF", detail: "Rapi untuk dikirim", extensions: ["docx", "doc"], accept: WORD },
  { id: "excel-to-pdf", title: "Excel → PDF", detail: "Tabel tetap terbaca", extensions: ["xlsx", "xls"], accept: EXCEL },
  { id: "ppt-to-pdf", title: "PowerPoint → PDF", detail: "Slide jadi PDF", extensions: ["pptx", "ppt"], accept: POWERPOINT },
  { id: "pdf-to-jpg", title: "PDF → JPG", detail: "Satu ZIP berisi gambar", extensions: ["pdf"], accept: [MIME.pdf] },
  { id: "jpg-to-pdf", title: "JPG → PDF", detail: "Foto jadi satu PDF", extensions: ["jpg", "jpeg", "png"], accept: IMAGE }
];

const LEVELS: Array<{ key: CompressionLevel; label: string; hint: string }> = [
  { key: "low", label: "Ringan", hint: "Kualitas hampir sama" },
  { key: "recommended", label: "Seimbang", hint: "Disarankan" },
  { key: "extreme", label: "Maksimal", hint: "Ukuran terkecil" }
];

function extensionOf(filename: string): string {
  const match = /\.([A-Za-z0-9]{1,5})$/.exec(filename.trim());
  return match ? match[1].toLowerCase() : "";
}

export default function DocumentToolScreen() {
  const c = useThemeColors();
  const [mode, setMode] = useState<Mode>("convert");
  const [conversion, setConversion] = useState<ConversionId>("pdf-to-word");
  const [picked, setPicked] = useState<Picked | null>(null);
  const [level, setLevel] = useState<CompressionLevel>("recommended");
  const [phase, setPhase] = useState<Phase>("idle");
  const [resultFile, setResultFile] = useState<ExpoFile | null>(null);
  const [result, setResult] = useState<{ inputBytes: number; outputBytes: number; provider: string; format: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const busy = phase === "reading" || phase === "uploading";
  const active = CONVERSIONS.find((item) => item.id === conversion) ?? CONVERSIONS[0];

  function switchMode(next: Mode) {
    if (busy || next === mode) return;
    setMode(next);
    cleanupFile(resultFile);
    setResultFile(null);
    setResult(null);
    setPicked(null);
    setError(null);
    setPhase("idle");
  }

  async function pick() {
    if (busy) return;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: mode === "compress" ? [MIME.pdf] : active.accept,
        copyToCacheDirectory: true,
        multiple: false
      });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      const filename = asset.name ?? (mode === "compress" ? "dokumen.pdf" : "berkas");
      const extension = extensionOf(filename);
      const allowed = mode === "compress" ? ["pdf"] : active.extensions;
      if (!allowed.includes(extension)) {
        setError(`Berkas harus ${allowed.map((item) => item.toUpperCase()).join(" atau ")}.`);
        return;
      }
      cleanupFile(resultFile);
      setResultFile(null);
      setResult(null);
      setError(null);
      setPhase("idle");
      setPicked({ uri: asset.uri, filename, size: asset.size ?? 0, extension });
    } catch {
      notifyError("Pemilih berkas tidak bisa dibuka", "Coba lagi, lalu pilih berkas yang sesuai.");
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
        throw new Error(`Berkas ${formatBytes(size)} melebihi batas ${formatBytes(MAX_BYTES)}. Pecah atau perkecil dulu.`);
      }
      const base64 = await file.base64();
      setPhase("uploading");
      const baseName = picked.filename.replace(/\.[^.]+$/, "") || "dokumen";

      if (mode === "compress") {
        const output = await compressDocument({ file: base64, filename: picked.filename, level });
        const written = await writeBase64File(output.data, "pdf", `${baseName}-kompres`);
        setResultFile(written);
        setResult({ inputBytes: output.inputBytes, outputBytes: output.outputBytes, provider: output.provider, format: "pdf" });
        const saved = output.inputBytes - output.outputBytes;
        notifySuccess(
          "PDF dikompres",
          saved > 0 ? `Hemat ${formatBytes(saved)} (${Math.round((saved / output.inputBytes) * 100)}%).` : "Berkas sudah cukup optimal."
        );
      } else {
        const output = await convertDocument({ file: base64, filename: picked.filename, conversion });
        const written = await writeBase64File(output.data, output.format, `${baseName}-${output.format}`);
        setResultFile(written);
        setResult({
          inputBytes: output.inputBytes,
          outputBytes: output.outputBytes,
          provider: output.provider,
          format: output.format
        });
        notifySuccess("Konversi selesai", `Berkas ${output.format.toUpperCase()} siap disimpan.`);
      }
      setPhase("done");
    } catch (cause) {
      setPhase("idle");
      setError(cause instanceof Error ? cause.message : "Dokumen gagal diproses.");
    }
  }

  async function save() {
    if (!resultFile || !result) return;
    try {
      await shareFile(resultFile, MIME[result.format] ?? "application/octet-stream");
    } catch (cause) {
      notifyError("Tidak bisa menyimpan berkas", cause instanceof Error ? cause.message : "Coba lagi.");
    }
  }

  function reset() {
    if (busy) return;
    cleanupFile(resultFile);
    setResultFile(null);
    setPicked(null);
    setResult(null);
    setError(null);
    setPhase("idle");
  }

  return (
    <Screen>
      <AppHeader title="Dokumen" subtitle="Konversi format & perkecil PDF" />

      <View className="flex-row items-start rounded-hero bg-brand-amberSoft p-4">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/70">
          <FileArchive color={palette.amber} size={22} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-[15px] font-extrabold text-[#7A5210]">PDF, Word, Excel, PowerPoint, JPG</Text>
          <Text className="mt-1 text-[11px] leading-5 text-[#7A5210]">
            Konversi dua arah atau perkecil PDF. Berkas diproses di server DockKey, batas {formatBytes(MAX_BYTES)}.
          </Text>
        </View>
      </View>

      <View className="mt-4 flex-row rounded-control bg-light-background p-1 dark:bg-dark-background">
        {([
          { key: "convert" as Mode, label: "Konversi" },
          { key: "compress" as Mode, label: "Kompres PDF" }
        ]).map((item) => {
          const isActive = mode === item.key;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              onPress={() => switchMode(item.key)}
              disabled={busy}
              className="flex-1 items-center rounded-[14px] py-2.5"
              style={{ backgroundColor: isActive ? palette.coral : "transparent" }}
            >
              <Text
                className="text-[12px] font-extrabold"
                style={{ color: isActive ? palette.cream : c.muted }}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {mode === "convert" ? (
        <View className="mt-4">
          <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
            Mau diubah ke apa?
          </Text>
          <View className="mt-2 flex-row flex-wrap gap-2">
            {CONVERSIONS.map((item) => {
              const isActive = conversion === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isActive }}
                  onPress={() => {
                    if (busy || isActive) return;
                    setConversion(item.id);
                    setPicked(null);
                    setError(null);
                    cleanupFile(resultFile);
                    setResultFile(null);
                    setResult(null);
                    setPhase("idle");
                  }}
                  disabled={busy}
                  className="rounded-control border px-3 py-2"
                  style={{
                    borderColor: isActive ? palette.coral : c.border,
                    backgroundColor: isActive ? palette.coralSoft : "transparent"
                  }}
                >
                  <Text className="text-[12px] font-extrabold" style={{ color: isActive ? palette.burgundy : c.text }}>
                    {item.title}
                  </Text>
                  <Text className="mt-0.5 text-[10px]" style={{ color: isActive ? "#7A4A44" : c.muted }}>
                    {item.detail}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : (
        <View className="mt-4">
          <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
            Tingkat kompresi
          </Text>
          <View className="mt-2 flex-row gap-2">
            {LEVELS.map((item) => {
              const isActive = level === item.key;
              return (
                <Pressable
                  key={item.key}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isActive }}
                  onPress={() => setLevel(item.key)}
                  disabled={busy}
                  className="flex-1 rounded-control border px-3 py-2"
                  style={{
                    borderColor: isActive ? palette.coral : c.border,
                    backgroundColor: isActive ? palette.coralSoft : "transparent"
                  }}
                >
                  <Text className="text-[12px] font-extrabold" style={{ color: isActive ? palette.burgundy : c.text }}>
                    {item.label}
                  </Text>
                  <Text className="mt-0.5 text-[10px]" style={{ color: isActive ? "#7A4A44" : c.muted }}>
                    {item.hint}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      <Card className="mt-4">
        {picked ? (
          <View>
            <Text numberOfLines={1} className="text-sm font-extrabold text-light-text dark:text-dark-text">
              {picked.filename}
            </Text>
            <Text className="mt-1 text-[11px] text-light-muted dark:text-dark-muted">
              {picked.size > 0 ? formatBytes(picked.size) : "Ukuran tidak diketahui"} · {picked.extension.toUpperCase()}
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
            <Text className="mt-3 text-sm font-extrabold text-light-text dark:text-dark-text">
              Pilih berkas {mode === "compress" ? "PDF" : active.extensions.map((item) => item.toUpperCase()).join(" / ")}
            </Text>
            <Text className="mt-1 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
              Diambil dari penyimpanan perangkat. Tidak ada unggahan otomatis.
            </Text>
          </Pressable>
        )}

        {error ? (
          <View className="mt-3 flex-row items-start rounded-control bg-brand-coralSoft p-3">
            <AlertCircle color={palette.danger} size={16} />
            <Text className="ml-2 flex-1 text-[11px] leading-5 text-[#8C2F22]">{error}</Text>
          </View>
        ) : null}

        <View className="mt-4">
          <PrimaryButton
            title={
              phase === "reading"
                ? "Membaca berkas…"
                : phase === "uploading"
                  ? mode === "compress"
                    ? "Mengompres PDF…"
                    : "Mengonversi…"
                  : mode === "compress"
                    ? "Kompres PDF"
                    : `Ubah ke ${active.title.split("→")[1]?.trim() ?? "hasil"}`
            }
            onPress={() => void run()}
            loading={busy}
            disabled={!picked || busy}
            icon={Sparkles}
          />
        </View>
        <Text className="mt-2 text-center text-[10px] leading-4 text-light-muted dark:text-dark-muted">
          Diproses penyedia tepercaya lewat server DockKey. Kunci penyedia tidak pernah masuk ke aplikasi.
        </Text>
      </Card>

      {phase === "uploading" ? (
        <View className="mt-4 flex-row items-center justify-center rounded-card bg-brand-coralSoft p-4">
          <ActivityIndicator color={palette.coral} />
          <Text className="ml-3 flex-1 text-[11px] leading-5 text-[#7A4A44]">
            Proses ini bisa memakan beberapa detik. Jangan tutup halaman.
          </Text>
        </View>
      ) : null}

      {resultFile && result ? (
        <Card className="mt-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">
              Hasil {result.format.toUpperCase()}
            </Text>
            <Text className="text-[10px] font-bold text-light-muted dark:text-dark-muted">{result.provider}</Text>
          </View>
          <View className="mt-3 rounded-control bg-light-background p-3 dark:bg-dark-background">
            <Text className="text-[11px] text-light-muted dark:text-dark-muted">
              Sebelum {formatBytes(result.inputBytes)} → sesudah {formatBytes(result.outputBytes)}
            </Text>
            {mode === "compress" ? (
              <Text className="mt-1 text-[11px] font-extrabold text-brand-green">
                {result.outputBytes < result.inputBytes
                  ? `Hemat ${formatBytes(result.inputBytes - result.outputBytes)} (${Math.round(((result.inputBytes - result.outputBytes) / result.inputBytes) * 100)}%)`
                  : "Ukuran hampir sama — berkas sudah optimal"}
              </Text>
            ) : (
              <Text className="mt-1 text-[11px] font-extrabold text-brand-green">Format berhasil diubah.</Text>
            )}
          </View>
          <View className="mt-4 flex-row gap-2">
            <View className="flex-1">
              <PrimaryButton title="Simpan berkas" onPress={() => void save()} icon={Share2} />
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
