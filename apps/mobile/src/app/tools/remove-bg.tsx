import { useState } from "react";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { AlertCircle, Download, Eraser, ImagePlus, RefreshCw, Sparkles } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { AppHeader } from "../../components/ui/AppHeader";
import { Card } from "../../components/ui/Card";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { notifyError, notifySuccess } from "../../components/feedback/dialog-store";
import { removeBackground } from "../../lib/api";
import { cleanupFile, formatBytes, saveImageToGallery, writeBase64File } from "../../lib/media";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";
import type { File as ExpoFile } from "expo-file-system";

const MAX_BYTES = 3 * 1024 * 1024;

type Picked = { uri: string; filename: string; width: number; height: number; size?: number };
type Phase = "idle" | "preparing" | "uploading" | "done";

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
  if (file.size > MAX_BYTES) throw new Error("Gambar masih terlalu besar setelah diperkecil. Pilih gambar lain.");
  return { base64: result.base64, filename: "gambar.jpg" };
}

export default function RemoveBackgroundScreen() {
  const c = useThemeColors();
  const [picked, setPicked] = useState<Picked | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [base64, setBase64] = useState<string | null>(null);
  const [bytes, setBytes] = useState<number | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const [resultFile, setResultFile] = useState<ExpoFile | null>(null);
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
      cleanupFile(resultFile);
      setResultFile(null);
      setBase64(null);
      setBytes(null);
      setProvider(null);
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
    setError(null);
    setPhase("preparing");
    try {
      const prepared = await prepareImage(picked);
      setPhase("uploading");
      const result = await removeBackground({ image: prepared.base64, filename: prepared.filename });
      const file = await writeBase64File(result.image, "png", picked.filename.replace(/\.[^.]+$/, "") || "tanpa-latar");
      setBase64(result.image);
      setBytes(result.bytes);
      setProvider(result.provider);
      setResultFile(file);
      setPhase("done");
      notifySuccess("Latar dihapus", "Hasil PNG transparan sudah siap. Ketuk Simpan PNG untuk menyimpan ke galeri.");
    } catch (cause) {
      setPhase("idle");
      setError(cause instanceof Error ? cause.message : "Gambar gagal diproses.");
    }
  }

  async function save() {
    if (!resultFile) return;
    try {
      await saveImageToGallery(resultFile);
      notifySuccess("PNG tersimpan", "Gambar transparan sudah masuk ke galeri perangkat.");
    } catch (cause) {
      notifyError("Tidak bisa menyimpan PNG", cause instanceof Error ? cause.message : "Coba lagi.");
    }
  }

  function reset() {
    if (busy) return;
    cleanupFile(resultFile);
    setResultFile(null);
    setPicked(null);
    setBase64(null);
    setBytes(null);
    setProvider(null);
    setError(null);
    setPhase("idle");
  }

  return (
    <Screen>
      <AppHeader title="Hapus Latar" subtitle="Hilangkan background otomatis" />

      <View className="flex-row items-start rounded-hero bg-brand-coralSoft p-4">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/70">
          <Eraser color={palette.coral} size={22} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-[15px] font-extrabold text-brand-burgundy">PNG transparan dalam sekali kirim</Text>
          <Text className="mt-1 text-[11px] leading-5 text-[#7A4A44]">
            Cocok untuk produk, foto orang, dan objek. Diproses di server DockKey dengan penyedia aman.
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
            <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-coralSoft">
              <ImagePlus color={palette.coral} size={28} />
            </View>
            <Text className="mt-3 text-sm font-extrabold text-light-text dark:text-dark-text">Pilih gambar dari galeri</Text>
            <Text className="mt-1 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
              PNG, JPG, atau WebP. Gambar besar diperkecil otomatis sebelum dikirim.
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
            title={phase === "preparing" ? "Menyiapkan gambar…" : phase === "uploading" ? "Menghapus latar…" : "Hapus latar"}
            onPress={() => void run()}
            loading={busy}
            disabled={!picked || busy}
            icon={Sparkles}
          />
        </View>
        <Text className="mt-2 text-center text-[10px] leading-4 text-light-muted dark:text-dark-muted">
          Gambar dikirim ke server DockKey. Kunci penyedia tidak pernah masuk ke aplikasi.
        </Text>
      </Card>

      {phase === "uploading" ? (
        <View className="mt-4 flex-row items-center justify-center rounded-card bg-brand-coralSoft p-4">
          <ActivityIndicator color={palette.coral} />
          <Text className="ml-3 flex-1 text-[11px] leading-5 text-[#7A4A44]">
            Proses AI bisa memakan beberapa detik. Jangan tutup halaman ini.
          </Text>
        </View>
      ) : null}

      {base64 ? (
        <Card className="mt-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">Hasil transparan</Text>
            <Text className="text-[10px] font-bold text-light-muted dark:text-dark-muted">
              {bytes ? formatBytes(bytes) : "PNG"}
              {provider ? ` · ${provider}` : ""}
            </Text>
          </View>
          <View className="mt-3 items-center justify-center overflow-hidden rounded-control border border-light-border bg-[#EFE9E0] p-3 dark:border-dark-border">
            <Image source={{ uri: `data:image/png;base64,${base64}` }} style={{ width: 200, height: 200 }} resizeMode="contain" />
          </View>
          <View className="mt-4 flex-row gap-2">
            <View className="flex-1">
              <PrimaryButton title="Simpan PNG" onPress={() => void save()} icon={Download} />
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

      <View className="mt-6 rounded-card border border-light-border p-4 dark:border-dark-border">
        <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
          Tips hasil terbaik
        </Text>
        <Text className="mt-2 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
          Gunakan pencahayaan rata dan subjek yang jelas. Objek transparan (kaca, rambut halus) sebaiknya difoto dengan
          latar kontras. Hasil bisa berbeda tergantung gambar.
        </Text>
      </View>
    </Screen>
  );
}
