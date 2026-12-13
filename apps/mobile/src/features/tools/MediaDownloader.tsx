import { useEffect, useRef, useState } from "react";
import { Image, Linking, Pressable, Text, TextInput, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { ClipboardPaste, Download, ExternalLink, Link2, Music2, ShieldCheck, Video, X } from "lucide-react-native";
import { Card } from "../../components/ui/Card";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { notifyError, notifySuccess } from "../../components/feedback/dialog-store";
import { resolveMedia, type MediaFormat, type MediaInfo } from "../../lib/api";
import { cleanupFile, downloadMedia, formatBytes, formatDuration, saveVideoOrAudio, shareFile } from "../../lib/media";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";
import type { File } from "expo-file-system";

type Platform = "youtube" | "tiktok" | "instagram";
type Kind = "video" | "audio";
type Phase = "idle" | "resolving" | "ready" | "downloading" | "saving" | "done";

const PLATFORM: Record<Platform, { label: string; color: string; soft: string }> = {
  youtube: { label: "YouTube", color: "#C4302B", soft: "#FBE3DE" },
  tiktok: { label: "TikTok", color: "#111111", soft: "#EDE9FC" },
  instagram: { label: "Instagram", color: "#B0308A", soft: "#FCE4ED" }
};

const KINDS: { id: Kind; title: string; detail: string; icon: typeof Video }[] = [
  { id: "video", title: "Video", detail: "MP4, pilih resolusi", icon: Video },
  { id: "audio", title: "Lagu (MP3)", detail: "Audio, pilih kualitas", icon: Music2 }
];

function ProgressBar({ progress }: { progress: number | null }) {
  return (
    <View className="mt-3 h-2 overflow-hidden rounded-full bg-brand-coralSoft">
      <View
        className="h-2 rounded-full bg-brand-coral"
        style={{ width: progress == null ? "35%" : `${Math.max(4, Math.min(100, Math.round(progress * 100)))}%` }}
      />
    </View>
  );
}

export function MediaDownloader({ platform }: { platform: Platform }) {
  const c = useThemeColors();
  const meta = PLATFORM[platform];
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState<Kind>("video");
  const [info, setInfo] = useState<MediaInfo | null>(null);
  const [selected, setSelected] = useState<MediaFormat | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const fileRef = useRef<File | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      cleanupFile(fileRef.current);
    };
  }, []);

  const busy = phase === "resolving" || phase === "downloading" || phase === "saving";
  const kindFormats = info ? info.formats.filter((format) => format.kind === kind) : [];

  // Selalu pilih format pertama yang tersedia untuk jenis unduhan yang aktif.
  useEffect(() => {
    if (!info || kindFormats.length === 0) {
      setSelected(null);
      return;
    }
    if (!selected || !kindFormats.some((format) => format.id === selected.id)) {
      setSelected(kindFormats[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, info]);

  async function paste() {
    try {
      const value = (await Clipboard.getStringAsync()).trim();
      if (!value) {
        notifyError("Papan klip kosong", "Salin tautan video terlebih dahulu.");
        return;
      }
      setUrl(value);
      setError(null);
    } catch {
      notifyError("Tidak bisa menempel", "Izinkan DockKey membaca papan klip atau tempel tautan secara manual.");
    }
  }

  async function lookup() {
    if (busy) return;
    if (!url.trim()) {
      setError("Tempel tautan video terlebih dahulu.");
      return;
    }
    setError(null);
    setInfo(null);
    setSelected(null);
    setPhase("resolving");
    try {
      const result = await resolveMedia(url.trim());
      setInfo(result);
      setPhase("ready");
    } catch (cause) {
      setPhase("idle");
      setError(cause instanceof Error ? cause.message : "Tautan tidak dapat diproses.");
    }
  }

  async function startDownload() {
    if (!info || !selected || busy) return;
    setError(null);
    setPhase("downloading");
    setProgress(null);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const file = await downloadMedia(
        selected,
        info.title,
        ({ bytesWritten, totalBytes }) => {
          setProgress(totalBytes > 0 ? bytesWritten / totalBytes : null);
        },
        controller.signal
      );
      fileRef.current = file;
      setPendingFile(file);
      setPhase("saving");
      await saveVideoOrAudio(file);
      cleanupFile(file);
      fileRef.current = null;
      setPendingFile(null);
      setPhase("done");
      notifySuccess("Tersimpan ke galeri", `${info.title.slice(0, 60)} sudah masuk ke penyimpanan perangkat.`);
    } catch (cause) {
      const aborted = cause instanceof Error && cause.name === "AbortError";
      setPhase("ready");
      setError(aborted ? "Unduhan dibatalkan." : cause instanceof Error ? cause.message : "Unduhan gagal.");
    } finally {
      abortRef.current = null;
    }
  }

  function cancel() {
    abortRef.current?.abort();
  }

  async function manualSave() {
    if (!pendingFile) return;
    try {
      await shareFile(pendingFile, selected?.kind === "audio" ? "audio/mpeg" : "video/mp4");
    } catch (cause) {
      notifyError("Tidak bisa membuka menu simpan", cause instanceof Error ? cause.message : "Coba lagi.");
    }
  }

  function reset() {
    if (busy) return;
    cleanupFile(fileRef.current);
    fileRef.current = null;
    setPendingFile(null);
    setInfo(null);
    setSelected(null);
    setUrl("");
    setPhase("idle");
    setProgress(null);
    setError(null);
  }

  const duration = info ? formatDuration(info.durationSeconds) : null;
  const progressPercent = progress == null ? null : progress * 100;

  return (
    <View>
      <Card className="mt-4">
        <Text className="text-[15px] font-extrabold text-light-text dark:text-dark-text">
          Tempel tautan {meta.label}
        </Text>
        <View className="mt-3 flex-row items-center rounded-control border border-light-border bg-light-background px-3.5 dark:border-dark-border dark:bg-dark-background">
          <TextInput
            value={url}
            onChangeText={(value) => {
              setUrl(value);
              setError(null);
            }}
            placeholder="Ketik atau tempel di sini"
            placeholderTextColor={c.faint}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            editable={!busy}
            className="h-12 flex-1 text-[13px] text-light-text dark:text-dark-text"
            accessibilityLabel={`Tautan ${meta.label}`}
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Tempel tautan" onPress={() => void paste()} className="ml-2 p-1.5">
            <ClipboardPaste color={c.accent} size={18} />
          </Pressable>
        </View>

        <Text className="mt-4 text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
          Jenis unduhan
        </Text>
        <View className="mt-2 flex-row gap-2">
          {KINDS.map((item) => {
            const active = kind === item.id;
            const Icon = item.icon;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                onPress={() => setKind(item.id)}
                disabled={busy}
                className="flex-1 rounded-control border p-3"
                style={{
                  borderColor: active ? palette.coral : c.border,
                  backgroundColor: active ? palette.coralSoft : "transparent"
                }}
              >
                <View className="flex-row items-center">
                  <Icon color={active ? palette.coral : c.muted} size={16} />
                  <Text className="ml-1.5 text-[13px] font-extrabold" style={{ color: active ? palette.burgundy : c.text }}>
                    {item.title}
                  </Text>
                </View>
                <Text className="mt-1 text-[10px] leading-4" style={{ color: active ? "#7A4A44" : c.muted }}>
                  {item.detail}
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
      </Card>

      <View className="mt-4">
        <PrimaryButton
          title={phase === "resolving" ? "Memeriksa tautan…" : "Ambil detail"}
          onPress={() => void lookup()}
          loading={phase === "resolving"}
          disabled={busy || !url.trim()}
          icon={Link2}
        />
      </View>

      <Card className="mt-4">
        <Text className="text-[15px] font-extrabold text-light-text dark:text-dark-text">Hasil</Text>

        {!info ? (
          <Text className="mt-2 text-[13px] leading-5 text-light-muted dark:text-dark-muted">
            Hasil akan muncul di sini.
          </Text>
        ) : (
          <View className="mt-3">
            <View className="flex-row">
              {info.thumbnail ? (
                <Image
                  source={{ uri: info.thumbnail }}
                  style={{ width: 92, height: 92, borderRadius: 18 }}
                  resizeMode="cover"
                  accessibilityLabel="Thumbnail video"
                />
              ) : (
                <View className="h-[92px] w-[92px] items-center justify-center rounded-2xl" style={{ backgroundColor: meta.soft }}>
                  {kind === "audio" ? <Music2 color={meta.color} size={28} /> : <Video color={meta.color} size={28} />}
                </View>
              )}
              <View className="ml-3 flex-1">
                <Text numberOfLines={2} className="text-sm font-extrabold leading-5 text-light-text dark:text-dark-text">
                  {info.title}
                </Text>
                <Text numberOfLines={1} className="mt-1 text-[11px] text-light-muted dark:text-dark-muted">
                  {info.author}
                </Text>
                <View className="mt-2 flex-row items-center">
                  <View className="rounded-pill px-2 py-0.5" style={{ backgroundColor: meta.soft }}>
                    <Text className="text-[9px] font-extrabold uppercase tracking-wide" style={{ color: meta.color }}>
                      {meta.label}
                    </Text>
                  </View>
                  {duration ? (
                    <Text className="ml-2 text-[10px] font-semibold text-light-muted dark:text-dark-muted">{duration}</Text>
                  ) : null}
                </View>
              </View>
            </View>

            <Text className="mt-4 text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
              {kind === "video" ? "Opsi resolusi" : "Opsi kualitas suara"}
            </Text>
            <Text className="mt-1 text-[10px] leading-4 text-light-muted dark:text-dark-muted">
              {kind === "video"
                ? "Mengikuti resolusi sumber, dibatasi sampai 1080p. Pilihan teratas adalah kualitas terbaik yang tersedia."
                : "Pilih format audio yang dikirim penyedia. MP3 adalah pilihan paling kompatibel."}
            </Text>
            {kindFormats.length === 0 ? (
              <Text className="mt-2 text-[12px] leading-5 text-light-muted dark:text-dark-muted">
                Tautan ini tidak menyediakan pilihan {kind === "video" ? "video" : "audio"}.
              </Text>
            ) : (
              <View className="mt-2 flex-row flex-wrap gap-2">
                {kindFormats.map((format) => {
                  const active = selected?.id === format.id;
                  const Icon = format.kind === "audio" ? Music2 : Video;
                  return (
                    <Pressable
                      key={format.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: active }}
                      onPress={() => setSelected(format)}
                      disabled={busy}
                      className="flex-row items-center rounded-control border px-3 py-2"
                      style={{
                        borderColor: active ? palette.coral : c.border,
                        backgroundColor: active ? palette.coralSoft : "transparent"
                      }}
                    >
                      <Icon color={active ? palette.coral : c.muted} size={14} />
                      <Text className="ml-1.5 text-[11px] font-extrabold" style={{ color: active ? palette.burgundy : c.muted }}>
                        {format.label}
                      </Text>
                      {format.sizeBytes ? (
                        <Text className="ml-1.5 text-[9px] text-light-muted dark:text-dark-muted">{formatBytes(format.sizeBytes)}</Text>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            )}

            {phase === "downloading" || phase === "saving" ? (
              <View className="mt-4">
                <View className="flex-row items-center justify-between">
                  <Text className="text-[11px] font-bold text-light-muted dark:text-dark-muted">
                    {phase === "saving" ? "Menyimpan ke galeri…" : progressPercent == null ? "Mengunduh…" : `Mengunduh ${Math.round(progressPercent)}%`}
                  </Text>
                  {phase === "downloading" ? (
                    <Pressable accessibilityRole="button" onPress={cancel} className="flex-row items-center">
                      <X color={c.danger} size={13} />
                      <Text className="ml-1 text-[11px] font-bold" style={{ color: c.danger }}>
                        Batal
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
                <ProgressBar progress={progress} />
              </View>
            ) : null}

            {pendingFile && phase !== "saving" ? (
              <View className="mt-4 rounded-control bg-brand-amberSoft p-3">
                <Text className="text-[11px] leading-5 text-[#7A5210]">
                  Berkas sudah diunduh tetapi belum masuk galeri. Simpan manual lewat menu berbagi.
                </Text>
                <Pressable accessibilityRole="button" onPress={() => void manualSave()} className="mt-2 flex-row items-center">
                  <ExternalLink color={palette.amber} size={14} />
                  <Text className="ml-1.5 text-[11px] font-extrabold" style={{ color: "#7A5210" }}>
                    Buka menu simpan
                  </Text>
                </Pressable>
              </View>
            ) : null}

            <View className="mt-4 flex-row gap-2">
              <View className="flex-1">
                <PrimaryButton
                  title={phase === "saving" ? "Menyimpan…" : phase === "downloading" ? "Mengunduh…" : kind === "audio" ? "Unduh lagu" : "Unduh video"}
                  onPress={() => void startDownload()}
                  loading={phase === "downloading" || phase === "saving"}
                  disabled={busy || !selected}
                  icon={Download}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Mulai ulang"
                onPress={reset}
                disabled={busy}
                className="h-[52px] w-[52px] items-center justify-center rounded-control border border-light-border dark:border-dark-border"
                style={{ opacity: busy ? 0.5 : 1 }}
              >
                <X color={c.muted} size={18} />
              </Pressable>
            </View>
          </View>
        )}
      </Card>

      {phase === "done" ? (
        <View className="mt-4 flex-row items-start rounded-card bg-brand-greenSoft p-4">
          <ShieldCheck color={palette.green} size={18} />
          <Text className="ml-2.5 flex-1 text-[11px] leading-5 text-[#1F6B5C]">
            Unduhan selesai. Berkas sementara sudah dibersihkan. Kamu bisa mengulang dengan tautan lain.
          </Text>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="link"
        onPress={() =>
          void Linking.openURL(
            platform === "youtube"
              ? "https://www.youtube.com/t/terms"
              : platform === "instagram"
                ? "https://help.instagram.com/581066165581870"
                : "https://www.tiktok.com/legal/terms-of-service"
          )
        }
        className="mt-5 flex-row items-center justify-center"
      >
        <Text className="text-[10px] font-semibold text-light-muted dark:text-dark-muted">
          Baca ketentuan {meta.label}
        </Text>
        <ExternalLink color={c.faint} size={11} style={{ marginLeft: 4 }} />
      </Pressable>
    </View>
  );
}
