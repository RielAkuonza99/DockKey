import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Image, Keyboard, Pressable, Text, TextInput, View } from "react-native";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import * as Clipboard from "expo-clipboard";
import {
  Download,
  Music2,
  Pause,
  Play,
  Search,
  Sparkles,
  TrendingUp,
  X
} from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { AppHeader } from "../../components/ui/AppHeader";
import { Card } from "../../components/ui/Card";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { notifyError, notifySuccess } from "../../components/feedback/dialog-store";
import {
  downloadMusic,
  searchMusic,
  streamMusic,
  trendingMusic,
  type MusicTrack
} from "../../lib/api";
import { cleanupFile, downloadMedia, formatDuration, saveVideoOrAudio, shareFile } from "../../lib/media";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";
import type { File as ExpoFile } from "expo-file-system";

function clock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  return `${minutes}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * One catalogue row. Memoised so a playback tick (twice a second) only redraws
 * the row that actually changed instead of the whole list.
 */
const TrackRow = memo(function TrackRow({
  track,
  isCurrent,
  isPlaying,
  opening,
  downloading,
  disabled,
  onPlay,
  onSave
}: {
  track: MusicTrack;
  isCurrent: boolean;
  isPlaying: boolean;
  opening: boolean;
  downloading: boolean;
  disabled: boolean;
  onPlay: (track: MusicTrack) => void;
  onSave: (track: MusicTrack) => void;
}) {
  return (
    <Card className={isCurrent ? "border border-brand-coral" : undefined}>
      <View className="flex-row items-center">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`}
          onPress={() => onPlay(track)}
          className="relative"
        >
          {track.artwork ? (
            <Image source={{ uri: track.artwork }} style={{ width: 56, height: 56, borderRadius: 14 }} />
          ) : (
            <View className="h-14 w-14 items-center justify-center rounded-[14px] bg-brand-lavenderSoft">
              <Music2 color={palette.lavender} size={22} />
            </View>
          )}
          <View className="absolute inset-0 items-center justify-center rounded-[14px] bg-black/35">
            {opening ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : isCurrent && isPlaying ? (
              <Pause color="#FFFFFF" size={18} />
            ) : (
              <Play color="#FFFFFF" size={18} />
            )}
          </View>
        </Pressable>

        <View className="ml-3 flex-1">
          <Text numberOfLines={1} className="text-[13px] font-extrabold text-light-text dark:text-dark-text">
            {track.title}
          </Text>
          <Text numberOfLines={1} className="mt-0.5 text-[11px] text-light-muted dark:text-dark-muted">
            {track.artist}
            {track.genre ? ` · ${track.genre}` : ""}
          </Text>
          <Text className="mt-1 text-[10px] text-light-muted dark:text-dark-muted">
            {formatDuration(track.durationSeconds) ?? "—"}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Simpan ${track.title}`}
          onPress={() => onSave(track)}
          disabled={disabled || !track.streamable}
          className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-coralSoft"
          style={{ opacity: disabled && !downloading ? 0.4 : 1 }}
        >
          {downloading ? (
            <ActivityIndicator color={palette.coral} size="small" />
          ) : (
            <Download color={palette.coral} size={17} />
          )}
        </Pressable>
      </View>
    </Card>
  );
});

export default function MusicToolScreen() {
  const c = useThemeColors();
  // A slower status tick is enough for a progress bar and keeps the screen from
  // re-rendering twice a second.
  const player = useAudioPlayer(undefined, { updateInterval: 1000 });
  const status = useAudioPlayerStatus(player);

  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [listLabel, setListLabel] = useState("Sedang populer");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState<MusicTrack | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const fileRef = useRef<ExpoFile | null>(null);

  useEffect(() => {
    let active = true;
    trendingMusic()
      .then((data) => {
        if (active) setTracks(data.tracks);
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : "Katalog musik tidak dapat dimuat.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      cleanupFile(fileRef.current);
      try {
        player.pause();
      } catch {
        // Player may already be released when the screen unmounts.
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playing = Boolean(current && status.playing);
  const progress = useMemo(() => {
    const total = status.duration || current?.durationSeconds || 0;
    if (!total) return 0;
    return Math.min(1, Math.max(0, status.currentTime / total));
  }, [status.currentTime, status.duration, current]);

  async function submit() {
    const term = query.trim();
    if (term.length < 2) {
      setError("Tulis minimal 2 karakter untuk mencari.");
      return;
    }
    Keyboard.dismiss();
    setSearching(true);
    setError(null);
    try {
      const data = await searchMusic(term);
      setTracks(data.tracks);
      setListLabel(`Hasil untuk “${term}”`);
      if (data.tracks.length === 0) setError("Tidak ada lagu yang cocok. Coba kata kunci lain.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pencarian gagal.");
    } finally {
      setSearching(false);
    }
  }

  async function resetList() {
    setQuery("");
    setSearching(true);
    setError(null);
    try {
      const data = await trendingMusic();
      setTracks(data.tracks);
      setListLabel("Sedang populer");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Katalog musik tidak dapat dimuat.");
    } finally {
      setSearching(false);
    }
  }

  async function playTrack(track: MusicTrack) {
    setError(null);
    if (current?.id === track.id) {
      if (status.playing) player.pause();
      else player.play();
      return;
    }
    setOpeningId(track.id);
    try {
      const data = await streamMusic(track.id);
      player.replace({ uri: data.url });
      player.play();
      setCurrent(data.track);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Lagu tidak dapat diputar.");
    } finally {
      setOpeningId(null);
    }
  }

  async function saveTrack(track: MusicTrack) {
    if (downloadingId) return;
    setDownloadingId(track.id);
    setError(null);
    cleanupFile(fileRef.current);
    fileRef.current = null;
    try {
      const data = await downloadMusic(track.id);
      const file = await downloadMedia(
        { id: track.id, kind: "audio", label: "MP3", ext: "mp3", url: data.url },
        `${track.artist} - ${track.title}`
      );
      fileRef.current = file;
      try {
        await saveVideoOrAudio(file);
        notifySuccess("Lagu tersimpan", `${track.title} masuk ke penyimpanan perangkat.`);
        cleanupFile(file);
        fileRef.current = null;
      } catch {
        await shareFile(file, "audio/mpeg");
      }
    } catch (cause) {
      notifyError("Lagu gagal diunduh", cause instanceof Error ? cause.message : "Coba lagi nanti.");
    } finally {
      setDownloadingId(null);
    }
  }

  async function pasteSearch() {
    try {
      const value = (await Clipboard.getStringAsync()).trim();
      if (!value) return;
      setQuery(value.slice(0, 120));
    } catch {
      // Clipboard is optional; typing still works.
    }
  }

  // Stable handlers keep the memoised rows from re-rendering with the parent.
  const playRef = useRef(playTrack);
  const saveRef = useRef(saveTrack);
  playRef.current = playTrack;
  saveRef.current = saveTrack;
  const handlePlay = useCallback((track: MusicTrack) => void playRef.current(track), []);
  const handleSave = useCallback((track: MusicTrack) => void saveRef.current(track), []);

  return (
    <Screen>
      <AppHeader title="Musik" subtitle="Cari, putar, dan simpan lagu" />

      <View className="rounded-hero bg-brand-burgundy p-5">
        <View className="flex-row items-center">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
            <Music2 color={palette.coralSoft} size={22} />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-[16px] font-extrabold text-brand-cream">
              {current ? current.title : "Katalog Audius"}
            </Text>
            <Text numberOfLines={1} className="mt-0.5 text-[11px] text-[#E9CFD2]">
              {current ? current.artist : "Lagu gratis dan legal untuk didengarkan di DockKey."}
            </Text>
          </View>
          {current ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={playing ? "Jeda lagu" : "Putar lagu"}
              onPress={() => (playing ? player.pause() : player.play())}
              className="h-12 w-12 items-center justify-center rounded-full bg-brand-coral"
            >
              {playing ? <Pause color={palette.cream} size={20} /> : <Play color={palette.cream} size={20} />}
            </Pressable>
          ) : (
            <Sparkles color={palette.coralSoft} size={20} />
          )}
        </View>

        {current ? (
          <View className="mt-4">
            <View className="h-1.5 overflow-hidden rounded-full bg-white/15">
              <View className="h-1.5 rounded-full bg-brand-coral" style={{ width: `${Math.max(2, progress * 100)}%` }} />
            </View>
            <View className="mt-1.5 flex-row justify-between">
              <Text className="text-[10px] text-[#E9CFD2]">{clock(status.currentTime)}</Text>
              <Text className="text-[10px] text-[#E9CFD2]">
                {clock(status.duration || current.durationSeconds)}
              </Text>
            </View>
          </View>
        ) : null}
      </View>

      <View className="mt-4 flex-row items-center rounded-control border border-light-border bg-light-surface px-3 dark:border-dark-border dark:bg-dark-surface">
        <Search color={c.muted} size={16} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => void submit()}
          placeholder="Judul lagu atau nama artis"
          placeholderTextColor={c.faint}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          className="ml-2 h-12 flex-1 text-[14px] text-light-text dark:text-dark-text"
          accessibilityLabel="Cari musik"
        />
        {query.length > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Bersihkan pencarian" onPress={() => setQuery("")} className="p-1.5">
            <X color={c.faint} size={16} />
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel="Tempel kata kunci" onPress={() => void pasteSearch()} className="p-1.5">
            <Text className="text-[10px] font-extrabold" style={{ color: c.accent }}>
              TEMPEL
            </Text>
          </Pressable>
        )}
      </View>

      <View className="mt-3">
        <PrimaryButton
          title={searching ? "Mencari…" : "Cari lagu"}
          icon={Search}
          loading={searching}
          disabled={searching || query.trim().length < 2}
          onPress={() => void submit()}
        />
      </View>

      <View className="mt-5 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <TrendingUp color={palette.coral} size={15} />
          <Text className="ml-1.5 text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
            {listLabel}
          </Text>
        </View>
        {listLabel !== "Sedang populer" ? (
          <Pressable accessibilityRole="button" onPress={() => void resetList()}>
            <Text className="text-[11px] font-extrabold" style={{ color: c.accent }}>
              Populer
            </Text>
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <View className="mt-3 rounded-control bg-brand-coralSoft p-3">
          <Text className="text-[11px] leading-5 text-[#8C2F22]">{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <View className="mt-10 items-center">
          <ActivityIndicator color={palette.coral} />
        </View>
      ) : (
        <View className="mt-3 gap-2">
          {tracks.map((track) => (
            <TrackRow
              key={track.id}
              track={track}
              isCurrent={current?.id === track.id}
              isPlaying={playing}
              opening={openingId === track.id}
              downloading={downloadingId === track.id}
              disabled={Boolean(downloadingId)}
              onPlay={handlePlay}
              onSave={handleSave}
            />
          ))}
        </View>
      )}

      <Text className="mt-6 px-1 text-[10px] leading-5 text-light-muted dark:text-dark-muted">
        Lagu berasal dari katalog Audius. Memutar lagu gratis; menyimpan lagu memakai kuota Downloader harian.
        Gunakan untuk keperluan pribadi dan hormati hak pencipta.
      </Text>
    </Screen>
  );
}
