import { Image, Text, View } from "react-native";
import { Grid2X2, House, Settings } from "lucide-react-native";
import { usePathname, useRouter } from "expo-router";
import { PressableScale } from "../ui/PressableScale";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";
import { useRecentUpdateBadge } from "../../features/updates/use-recent-update-badge";

const items = [
  { key: "home", label: "Home", href: "/", icon: House, match: "/" },
  { key: "tools", label: "Tools", href: "/tools", icon: Grid2X2, match: "/tools" },
  { key: "settings", label: null, href: "/settings", icon: Settings, match: "/settings" }
] as const;

export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const c = useThemeColors();
  const updateBadge = useRecentUpdateBadge();

  return (
    <View className="flex-row items-center justify-between px-5 pb-2 pt-3">
      <View className="flex-row items-center">
        <View className="h-10 w-10 items-center justify-center overflow-hidden rounded-2xl bg-brand-coralSoft">
          <Image
            source={require("../../../assets/mascot.png")}
            style={{ width: 34, height: 34 }}
            resizeMode="contain"
            accessibilityLabel="Maskot RillKU"
          />
        </View>
        <View className="ml-2">
          <Text className="text-[15px] font-extrabold leading-5 text-light-text dark:text-dark-text">DockKey</Text>
          <Text className="text-[9px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
            by RillKU
          </Text>
        </View>
      </View>

      <View className="flex-row items-center rounded-pill border border-light-border bg-light-surface p-1 dark:border-dark-border dark:bg-dark-surface">
        {items.map(({ key, label, href, icon: Icon, match }) => {
          const active = match === "/" ? pathname === "/" : pathname.startsWith(match);
          const showBadge = key === "settings" && Boolean(updateBadge);
          return (
            <PressableScale
              key={key}
              accessibilityRole="button"
              accessibilityLabel={label ?? "Pengaturan"}
              accessibilityState={{ selected: active }}
              onPress={() => {
                if (!active) router.replace(href);
              }}
              className={`h-9 flex-row items-center rounded-pill px-3 ${active ? "bg-brand-coral" : ""}`}
            >
              <Icon color={active ? palette.burgundy : c.muted} size={16} />
              {label ? (
                <Text
                  className={`ml-1.5 text-[11px] font-extrabold ${
                    active ? "text-[#3A2020]" : "text-light-muted dark:text-dark-muted"
                  }`}
                >
                  {label}
                </Text>
              ) : null}
              {showBadge ? (
                <View className="ml-1.5 h-2 w-2 rounded-full" style={{ backgroundColor: palette.coral }} />
              ) : null}
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}
