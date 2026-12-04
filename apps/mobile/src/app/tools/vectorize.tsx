import { useState } from "react";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { SvgXml } from "react-native-svg";
import { Check, FileImage, ImagePlus, RefreshCw, Share2, Sparkles, Wand2, X } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { AppHeader } from "../../components/ui/AppHeader";
import { Card } from "../../components/ui/Card";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { confirmDialog, notifyError, notifySuccess } from "../../components/feedback/dialog-store";
import { vectorizeImage, type VectorizeMode } from "../../lib/api";
import { cleanupFile, formatBytes, shareFile, writeSvgFile } from "../../lib/media";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";
import type { File as ExpoFile } from "expo-file-system";

const MAX_BYTES = 3 * 1024 * 1024;

type Picked = { uri: string; filename: string; width: number; height: number; size?: number };
type Phase = "idle" | "preparing" | "uploading" | "done";

const MODES: { id: VectorizeMode; title: string; detail: string; credits: string }[] = [
  { id: "production", title: "Kualitas penuh", detail: "SVG final siap pakai", credits: "1 kredit" },
  { id: "preview", title: "Pratinjau", detail: "Cek hasil lebih dulu", credits: "0,2 kredit" }
];

async function prepareImage(picked: Picked): Promise<{ base64: string; filename: string }> {
  const original = new File(picked.uri);
  if (original.size > 0 && original.size <= MAX_BYTES) {
    return { base64: await original.base64(), filename: picked.filename || "gambar.png" };
  }

  const width = Math.min(picked.width || 2000, 2000);
  let result = await manipulateAsync(picked.uri, [{ resize: { width } }], {
    compress: 0.85,
    format: SaveFormat.JPEG,
    base64: true
  });
  let file = new File(result.uri);
  if (!result.base64 || file.size > MAX_BYTES) {
    result = await manipulateAsync(picked.uri, [{ resize: { width: Math.min(width, 1400) } }], {
      compress: 0.75,
      format: SaveFormat.JPEG,
      base64: true
    });
    file = new File(result.uri);
  }
  if (!result.base64) throw new Error("Gambar tidak dapat dibaca. Coba pilih ulang.");
  if (file.size > MAX_BYTES) throw new Error("Gambar masih terlalu besar setelah diperkecil. Pilih gambar yang lebih sederhana.");
  return { base64: result.base64, filename: "gambar.jpg" };
}

export default function VectorizeToolScreen() {
  const c = useThemeColors();
  const [picked, setPicked] = useState<Picked | null>(null);
  const [mode, setMode] = useState<VectorizeMode>("production");
  const [phase, setPhase] = useState<Phase>("idle");
  const [svg, setSvg] = useState<string | null>(null);
  const [svgBytes, setSvgBytes] = useState<number | null>(null);
  const [svgFile, setSvgFile] = useState<ExpoFile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const busy = phase === "preparing" || phase === "uploading";

  async function pick() {
    if (busy) return;
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError("Izin galeri ditolak. Aktifkan izin foto untuk DockKey di pengaturan Android.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
        exif: false
      });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      cleanupFile(svgFile);
      setSvgFile(null);
      setSvg(null);
      setSvgBytes(null);
      setError(null);
      setPhase("idle");
      setPicked({
        uri: asset.uri,
        filename: asset.fileName ?? "gambar.png",
        width: asset.width ?? 0,
        height: asset.height ?? 0,
        size: asset.fileSize
      });
    } catch {
      notifyError("Galeri tidak bisa dibuka", "Coba lagi atau periksa izin aplikasi.");
    }
  }

  async function run() {
    if (!picked || busy) return;
    if (mode === "production") {
      const approved = await new Promise<boolean>((resolve) => {
        confirmDialog({
          title: "Gunakan 1 kredit?",
          message: "Mode kualitas penuh memakai 1 kredit Vectorizer.AI. Pilih Pratinjau (0,2 kredit) kalau hanya ingin mencoba.",
          confirmLabel: "Ya, vektorkan",
          cancelLabel: "Batal",
          onConfirm: () => resolve(true),
          onCancel: () => resolve(false)
        });
      });
      if (!approved) return;
    }

    setError(null);
    setPhase("preparing");
    try {
      const prepared = await prepareImage(picked);
      setPhase("uploading");
      const result = await vectorizeImage({ image: prepared.base64, filename: prepared.filename, mode });
      const file = await writeSvgFile(result.svg, picked.filename.replace(/\.[^.]+$/, "") || "vektor");
      setSvg(result.svg);
      setSvgBytes(result.bytes);
      setSvgFile(file);
      setPhase("done");
      notifySuccess("SVG siap", "Hasil vektor sudah dibuat. Simpan lewat menu berbagi.");
    } catch (cause) {
      setPhase("idle");
      setError(cause instanceof Error ? cause.message : "Gambar gagal divektorkan.");
    }
  }

  async function save() {
    if (!svgFile) return;
    try {
      await shareFile(svgFile, "image/svg+xml");
    } catch (cause) {
      notifyError("Tidak bisa menyimpan SVG", cause instanceof Error ? cause.message : "Coba lagi.");
    }
  }

  function reset() {
    if (busy) return;
    cleanupFile(svgFile);
    setSvgFile(null);
    setPicked(null);
    setSvg(null);
    setSvgBytes(null);
    setError(null);
    setPhase("idle");
  }

  return (
    <Screen>
      <AppHeader title="Vector IMG → SVG" subtitle="Gambar raster menjadi vektor tajam" />

      <View className="flex-row items-start rounded-hero bg-brand-lavenderSoft p-4">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/70">
          <Wand2 color="#5A4BA8" size={22} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-[15px] font-extrabold text-brand-burgundy">Diperbesar tanpa pecah</Text>
          <Text className="mt-1 text-[11px] leading-5 text-[#5A4A6E]">
            Cocok untuk logo, ikon, dan ilustrasi. Hasil berupa SVG yang bisa dipakai di desain, web, atau cetak.
          </Text>
        </View>
      </View>

      <Card className="mt-4">
        {picked ? (
          <View className="flex-row">
            <Image source={{ uri: picked.uri }} style={{ width: 96, height: 96, borderRadius: 18 }} resizeMode="cover" />
            <View className="ml-3 flex-1">
              <Text numberOfLines={1} className="text-sm font-extrabold text-light-text dark:text-dark-text">
                {picked.filename}
              </Text>
              <Text className="mt-1 text-[11px] text-light-muted dark:text-dark-muted">
                {picked.width > 0 ? `${picked.width} × ${picked.height}` : "Ukuran tidak diketahui"}
                {picked.size ? ` • ${formatBytes(picked.size)}` : ""}
              </Text>
              <Pressable accessibilityRole="button" onPress={() => void pick()} disabled={busy} className="mt-2 flex-row items-center">
                <RefreshCw color={c.accent} size={13} />
                <Text className="ml-1.5 text-[11px] font-extrabold" style={{ color: c.accent }}>
                  Ganti gambar
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => void pick()} className="items-center py-8">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-lavenderSoft">
              <ImagePlus color="#5A4BA8" size={28} />
            </View>
            <Text className="mt-3 text-sm font-extrabold text-light-text dark:text-dark-text">Pilih gambar dari galeri</Text>
            <Text className="mt-1 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
              PNG, JPG, atau WebP. Gambar besar diperkecil otomatis sebelum dikirim.
            </Text>
          </Pressable>
        )}

        <Text className="mt-5 text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
          Mode vektor
        </Text>
        <View className="mt-2 flex-row gap-2">
          {MODES.map((item) => {
            const active = mode === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                onPress={() => setMode(item.id)}
                disabled={busy}
                className="flex-1 rounded-control border p-3"
                style={{
                  borderColor: active ? palette.lavender : c.border,
                  backgroundColor: active ? palette.lavenderSoft : "transparent"
                }}
              >
                <View className="flex-row items-center justify-between">
                  <Text className="text-[12px] font-extrabold" style={{ color: active ? "#4A3D86" : c.text }}>
                    {item.title}
                  </Text>
                  {active ? <Check color="#5A4BA8" size={14} strokeWidth={3} /> : null}
                </View>
                <Text className="mt-1 text-[10px] leading-4" style={{ color: active ? "#5A4A6E" : c.muted }}>
                  {item.detail}
                </Text>
                <Text className="mt-1 text-[9px] font-extrabold uppercase tracking-wide" style={{ color: active ? "#5A4BA8" : c.faint }}>
                  {item.credits}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {error ? (
          <View className="mt-3 flex-row items-start rounded-control bg-brand-coralSoft p-3">
            <X color={c.danger} size={16} />
            <Text className="ml-2 flex-1 text-[11px] leading-5 text-[#8C2F22]">{error}</Text>
          </View>
        ) : null}

        <View className="mt-4">
          <PrimaryButton
            title={phase === "preparing" ? "Menyiapkan gambar…" : phase === "uploading" ? "Membuat vektor…" : "Vektorkan gambar"}
            onPress={() => void run()}
            loading={busy}
            disabled={!picked || busy}
            icon={Sparkles}
          />
        </View>
        <Text className="mt-2 text-center text-[10px] leading-4 text-light-muted dark:text-dark-muted">
          Diproses oleh Vectorizer.AI lewat server DockKey. Kunci API tidak pernah dikirim ke aplikasi.
        </Text>
      </Card>

      {phase === "uploading" ? (
        <View className="mt-4 flex-row items-center justify-center rounded-card bg-brand-lavenderSoft p-4">
          <ActivityIndicator color="#5A4BA8" />
          <Text className="ml-3 flex-1 text-[11px] leading-5 text-[#5A4A6E]">
            Proses vektor bisa memakan waktu hingga dua menit untuk gambar detail. Jangan tutup halaman ini.
          </Text>
        </View>
      ) : null}

      {svg ? (
        <Card className="mt-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">Hasil SVG</Text>
            <Text className="text-[10px] font-bold text-light-muted dark:text-dark-muted">
              {svgBytes ? formatBytes(svgBytes) : "SVG"}
            </Text>
          </View>
          <View className="mt-3 overflow-hidden rounded-control border border-light-border bg-white p-3 dark:border-dark-border">
            <SvgXml xml={svg} width="100%" height={220} />
          </View>
          <View className="mt-4 flex-row gap-2">
            <View className="flex-1">
              <PrimaryButton title="Simpan SVG" onPress={() => void save()} icon={Share2} />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mulai ulang"
              onPress={reset}
              className="h-[52px] w-[52px] items-center justify-center rounded-control border border-light-border dark:border-dark-border"
            >
              <X color={c.muted} size={18} />
            </Pressable>
          </View>
        </Card>
      ) : null}

      <View className="mt-6 rounded-card border border-light-border p-4 dark:border-dark-border">
        <View className="flex-row items-center">
          <FileImage color={c.accent} size={16} />
          <Text className="ml-2 text-[11px] font-extrabold text-light-text dark:text-dark-text">Tips hasil terbaik</Text>
        </View>
        <Text className="mt-2 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
          Gunakan gambar dengan latar sederhana dan resolusi cukup. Foto detail tinggi bisa menghasilkan SVG besar;
          mode Pratinjau membantu mengecek hasil sebelum memakai kredit penuh.
        </Text>
      </View>
    </Screen>
  );
}
