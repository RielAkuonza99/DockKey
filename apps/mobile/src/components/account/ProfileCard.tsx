import { Image, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ChevronRight, Crown, LogIn, ShieldCheck } from "lucide-react-native";
import { useAccountStore } from "../../features/account/account-store";
import { useEntitlementStore } from "../../features/account/entitlement-store";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";

function initials(name: string, email: string) {
  const source = name.trim() || email.trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DK";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function limitLabel(limit: number) {
  if (limit < 0) return "∞";
  return String(limit);
}

/** Account card: Google profile (photo/name/ID), plan and daily usage. */
export function ProfileCard({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const c = useThemeColors();
  const user = useAccountStore((state) => state.user);
  const entitlement = useEntitlementStore((state) => state.entitlement);

  if (!user) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Masuk ke akun DockKey"
        onPress={() => router.push("/billing" as never)}
        className="rounded-card border border-light-border bg-light-surface p-4 dark:border-dark-border dark:bg-dark-surface"
      >
        <View className="flex-row items-center">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-brand-coralSoft">
            <LogIn color={palette.coral} size={20} />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-[14px] font-extrabold text-light-text dark:text-dark-text">Masuk ke DockKey</Text>
            <Text className="mt-0.5 text-[11px] text-light-muted dark:text-dark-muted">
              Simpan profil dan lihat kuota harianmu.
            </Text>
          </View>
          <ChevronRight color={c.muted} size={18} />
        </View>
      </Pressable>
    );
  }

  const planName = entitlement?.planName ?? "Free";
  const unlimited = entitlement?.unlimited === true;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Buka profil dan langganan"
      onPress={() => router.push("/billing" as never)}
      className="rounded-card border border-light-border bg-light-surface p-4 dark:border-dark-border dark:bg-dark-surface"
    >
      <View className="flex-row items-center">
        {user.image ? (
          <Image source={{ uri: user.image }} style={{ width: 46, height: 46, borderRadius: 23 }} />
        ) : (
          <View className="h-[46px] w-[46px] items-center justify-center rounded-full bg-brand-burgundySoft">
            <Text className="text-[13px] font-extrabold text-brand-burgundy">{initials(user.name, user.email)}</Text>
          </View>
        )}
        <View className="ml-3 flex-1">
          <Text numberOfLines={1} className="text-[14px] font-extrabold text-light-text dark:text-dark-text">
            {user.name || user.email}
          </Text>
          <Text numberOfLines={1} className="mt-0.5 text-[11px] text-light-muted dark:text-dark-muted">
            {user.email}
          </Text>
          <Text numberOfLines={1} className="mt-0.5 text-[10px] text-light-muted dark:text-dark-muted">
            ID {user.id.slice(0, 12)}…
          </Text>
        </View>
        <View className="items-end">
          <View className="flex-row items-center rounded-pill bg-brand-coralSoft px-2.5 py-1">
            <Crown color={palette.coral} size={11} />
            <Text className="ml-1 text-[9px] font-extrabold uppercase tracking-wide text-[#8C2F22]">{planName}</Text>
          </View>
          <Text className="mt-1 text-[9px] font-semibold text-light-muted dark:text-dark-muted">
            {unlimited ? "Tanpa batas" : "Kuota harian"}
          </Text>
        </View>
      </View>

      {!compact && entitlement ? (
        <View className="mt-4 gap-2">
          {entitlement.usage.map((item) => {
            const percent = item.limit < 0 ? 100 : item.limit === 0 ? 0 : Math.min(100, Math.round((item.used / item.limit) * 100));
            return (
              <View key={item.key}>
                <View className="flex-row items-center justify-between">
                  <Text className="text-[10px] font-semibold text-light-muted dark:text-dark-muted">{item.label}</Text>
                  <Text className="text-[10px] font-semibold text-light-muted dark:text-dark-muted">
                    {item.used}/{limitLabel(item.limit)}
                  </Text>
                </View>
                <View className="mt-1 h-1.5 overflow-hidden rounded-full bg-light-border dark:bg-dark-border">
                  <View
                    style={{
                      width: `${percent}%`,
                      height: "100%",
                      backgroundColor: percent >= 100 ? "#C0432F" : palette.green
                    }}
                  />
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

      {!compact ? (
        <View className="mt-3 flex-row items-center">
          <ShieldCheck color={palette.green} size={13} />
          <Text className="ml-1.5 flex-1 text-[10px] text-light-muted dark:text-dark-muted">
            Kuota dihitung per tool dan diperbarui setiap hari.
          </Text>
          <ChevronRight color={c.muted} size={15} />
        </View>
      ) : null}
    </Pressable>
  );
}
