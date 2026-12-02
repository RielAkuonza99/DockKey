import { Pressable, Text, View } from "react-native";
import { House, LayoutGrid, Settings } from "lucide-react-native";
import { usePathname, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";

const items = [
  { key: "home", label: "Beranda", href: "/", icon: House, match: "/" },
  { key: "tools", label: "Tools", href: "/tools", icon: LayoutGrid, match: "/tools" },
  { key: "settings", label: "Pengaturan", href: "/settings", icon: Settings, match: "/settings" }
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();

  return (
    <View
      className="absolute bottom-0 left-0 right-0 border-t border-light-border bg-light-surface px-4 pt-2 dark:border-dark-border dark:bg-dark-surface"
      style={{ paddingBottom: Math.max(insets.bottom, 10) }}
    >
      <View className="flex-row items-center">
        {items.map(({ key, label, href, icon: Icon, match }) => {
          const active = match === "/" ? pathname === "/" : pathname.startsWith(match);
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: active }}
              onPress={() => {
                if (!active) router.replace(href as never);
              }}
              className="flex-1 items-center py-0.5"
            >
              <View
                className={`h-7 w-12 items-center justify-center rounded-pill ${active ? "bg-brand-accent" : ""}`}
              >
                <Icon color={active ? palette.onAccent : c.muted} size={18} strokeWidth={active ? 2.4 : 2} />
              </View>
              <Text
                className={`mt-1 text-[10px] ${
                  active
                    ? "font-extrabold text-light-text dark:text-dark-text"
                    : "font-semibold text-light-muted dark:text-dark-muted"
                }`}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
