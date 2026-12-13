import { useState } from "react";
import { Linking, Pressable, Text, TextInput, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { ClipboardPaste, ExternalLink, FileCode2, Link2, Search, ShieldCheck } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { AppHeader } from "../../components/ui/AppHeader";
import { Card } from "../../components/ui/Card";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { notifyError, notifySuccess } from "../../components/feedback/dialog-store";
import { findPreset, type PresetResult } from "../../lib/api";
import { palette } from "../../theme/tokens";

/**
 * Finds Alight Motion preset share links in a TikTok caption. The app only
 * displays the links — opening one hands the user to Alight Motion's own site.
 */
export default function TikTokPresetScreen() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PresetResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function paste() {
    const text = await Clipboard.getStringAsync();
    if (text) setUrl(text.trim());
  }

  async function run() {
    if (!url.trim() || busy) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await findPreset(url.trim()));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Preset tidak dapat dicari.");
    } finally {
      setBusy(false);
    }
  }

  async function open(link: string) {
    try {
      const supported = await Linking.canOpenURL(link);
      if (!supported) throw new Error("Tautan tidak dapat dibuka.");
      await Linking.openURL(link);
    } catch {
      notifyError("Tidak bisa membuka preset", "Periksa koneksi atau buka tautan di browser.");
    }
  }

  async function copy(link: string) {
    await Clipboard.setStringAsync(link);
    notifySuccess("Tautan disalin", "Tempel di aplikasi Alight Motion.");
  }

  return (
    <Screen>
      <AppHeader title="Preset AM dari TikTok" subtitle="Cari tautan di caption & komentar" />

      <View className="flex-row items-start rounded-hero bg-brand-coralSoft p-4">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/70">
          <FileCode2 color={palette.coral} size={22} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-[15px] font-extrabold text-brand-burgundy">Ambil preset yang dibagikan pembuat</Text>
          <Text className="mt-1 text-[11px] leading-5 text-[#7A4A44]">
            Banyak pembuat menaruh tautan di komentar atau balasan, bukan di caption. Keduanya ikut diperiksa.
          </Text>
        </View>
      </View>

      <Card className="mt-4">
        <Text className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wide text-light-muted dark:text-dark-muted">
          Tautan video TikTok
        </Text>
        <View className="flex-row items-center rounded-control border border-light-border bg-light-background px-3 dark:border-dark-border dark:bg-dark-background">
          <Link2 color={palette.light.muted} size={16} />
          <TextInput
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            placeholder="https://www.tiktok.com/@pembuat/video/…"
            placeholderTextColor={palette.light.muted}
            className="ml-2 h-12 flex-1 text-[13px] text-light-text dark:text-dark-text"
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Tempel tautan" onPress={() => void paste()} className="p-2">
            <ClipboardPaste color={palette.coral} size={16} />
          </Pressable>
        </View>

        <View className="mt-4">
          <PrimaryButton
            title={busy ? "Mencari preset…" : "Cari preset"}
            icon={Search}
            loading={busy}
            disabled={!url.trim() || busy}
            onPress={() => void run()}
          />
        </View>
        <Text className="mt-2 text-center text-[10px] leading-4 text-light-muted dark:text-dark-muted">
          Caption dan komentar publik diperiksa. DockKey tidak menyalin preset atau mengakses akunmu.
        </Text>
      </Card>

      {error ? (
        <View className="mt-4 flex-row items-start rounded-control bg-brand-coralSoft p-3">
          <ShieldCheck color={palette.danger} size={16} />
          <Text className="ml-2 flex-1 text-[11px] leading-5 text-[#8C2F22]">{error}</Text>
        </View>
      ) : null}

      {result ? (
        <Card className="mt-4">
          <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">
            {result.found ? `${result.links.length} preset ditemukan` : "Tautan preset belum ditemukan"}
          </Text>
          <Text className="mt-1 text-[10px] leading-4 text-light-muted dark:text-dark-muted">
            {result.scannedComments} komentar dan {result.scannedReplies} balasan diperiksa.
          </Text>
          {result.caption ? (
            <Text numberOfLines={4} className="mt-2 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
              “{result.caption}”
            </Text>
          ) : null}

          {result.links.map((link) => (
            <View key={link.url} className="mt-3 rounded-control border border-light-border p-3 dark:border-dark-border">
              <View className="flex-row items-center justify-between">
                <Text className="text-[11px] font-extrabold text-brand-coral">{link.host}</Text>
                <View className="rounded-pill bg-brand-greenSoft px-2 py-0.5">
                  <Text className="text-[9px] font-extrabold uppercase tracking-wide text-[#1F6B5C]">
                    {link.source === "caption" ? "Caption" : link.source === "reply" ? "Balasan" : "Komentar"}
                  </Text>
                </View>
              </View>
              <Text numberOfLines={2} className="mt-1 text-[10px] leading-4 text-light-muted dark:text-dark-muted">
                {link.url}
              </Text>
              <View className="mt-2 flex-row gap-2">
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void open(link.url)}
                  className="flex-1 flex-row items-center justify-center rounded-control bg-brand-coral p-2"
                >
                  <ExternalLink color={palette.burgundy} size={14} />
                  <Text className="ml-1 text-[11px] font-extrabold text-brand-burgundy">Buka preset</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void copy(link.url)}
                  className="flex-row items-center justify-center rounded-control border border-light-border px-3 dark:border-dark-border"
                >
                  <ClipboardPaste color={palette.coral} size={14} />
                  <Text className="ml-1 text-[11px] font-extrabold text-brand-coral">Salin</Text>
                </Pressable>
              </View>
            </View>
          ))}

          {!result.found ? (
            <Text className="mt-3 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
              Pembuat mungkin menaruh tautan di komentar yang lebih lama, atau meminta lewat pesan pribadi. Coba video
              lain yang memakai tautan alightcreative.com, alight.to, atau tautan pendek Alight Motion.
            </Text>
          ) : null}
        </Card>
      ) : null}
    </Screen>
  );
}
