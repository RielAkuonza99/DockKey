import { Pressable, Text, View } from "react-native";
import { CheckCircle2, Clock3, Send, ShieldCheck, Trash2, XCircle } from "lucide-react-native";
import { Screen } from "../components/ui/Screen";
import { Card } from "../components/ui/Card";
import { AppHeader } from "../components/ui/AppHeader";
import { confirmDialog } from "../components/feedback/dialog-store";
import { useHistoryStore } from "../features/history/history-store";
import { useThemeColors, withAlpha } from "../theme/use-theme-colors";

export default function HistoryScreen() {
  const items = useHistoryStore((state) => state.items);
  const clear = useHistoryStore((state) => state.clear);
  const c = useThemeColors();

  function askClear() {
    if (items.length === 0) return;
    confirmDialog({
      title: "Hapus semua riwayat?",
      message: "Riwayat aktivitas lokal di perangkat ini akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.",
      confirmLabel: "Hapus",
      cancelLabel: "Batal",
      destructive: true,
      onConfirm: clear
    });
  }

  return (
    <Screen>
      <AppHeader
        title="Riwayat"
        subtitle="Aktivitas lokal di perangkat ini"
        right={
          items.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hapus semua riwayat"
              onPress={askClear}
              className="h-10 w-10 items-center justify-center rounded-full"
              style={{ backgroundColor: withAlpha(c.danger, "1F") }}
            >
              <Trash2 color={c.danger} size={18} />
            </Pressable>
          ) : null
        }
      />

      {items.length === 0 ? (
        <Card padded={false} className="mt-4 items-center px-4 py-10">
          <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-brand-accent/10">
            <Clock3 color={c.accent} size={28} />
          </View>
          <Text className="text-lg font-extrabold text-light-text dark:text-dark-text">Belum ada aktivitas</Text>
          <Text className="mt-2 text-center text-sm leading-6 text-light-muted dark:text-dark-muted">
            Riwayat permintaan generator akan muncul di sini. Data hanya tersimpan di perangkatmu.
          </Text>
        </Card>
      ) : (
        <View className="mt-4 gap-3">
          {items.map((item) => {
            const accent = item.status === "success" ? c.success : c.danger;
            return (
              <Card key={item.id}>
                <View className="flex-row items-center">
                  <View
                    className="h-10 w-10 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: withAlpha(accent, "1F") }}
                  >
                    {item.action === "send" ? (
                      <Send color={accent} size={18} />
                    ) : (
                      <ShieldCheck color={accent} size={18} />
                    )}
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">
                      {item.action === "send"
                        ? "Email verifikasi dikirim"
                        : item.verification === "completed"
                          ? "Verifikasi selesai"
                          : "Verifikasi belum selesai"}
                    </Text>
                    <Text className="mt-1 text-xs text-light-muted dark:text-dark-muted">{item.email}</Text>
                  </View>
                  {item.status === "success" ? (
                    <CheckCircle2 color={c.success} size={20} />
                  ) : (
                    <XCircle color={c.danger} size={20} />
                  )}
                </View>
                <Text className="mt-3 text-sm leading-5 text-light-muted dark:text-dark-muted">{item.message}</Text>
                <Text className="mt-2 text-[11px] text-light-muted dark:text-dark-muted">
                  {new Date(item.createdAt).toLocaleString()}
                </Text>
              </Card>
            );
          })}
        </View>
      )}

      <Text className="mt-6 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Riwayat tidak dikirim ke server. Menghapus riwayat tidak memengaruhi akun email atau layanan pihak ketiga.
      </Text>
    </Screen>
  );
}
