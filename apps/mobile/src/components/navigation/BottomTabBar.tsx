import { useContext } from "react";
import { Pressable, Text, View } from "react-native";
import { House, LayoutGrid, SlidersHorizontal, type LucideIcon } from "lucide-react-native";
import type { BottomTabBarProps } from "expo-router/build/react-navigation/bottom-tabs";
import { BottomTabBarHeightCallbackContext } from "expo-router/build/react-navigation/bottom-tabs";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";

const ICONS: Record<string, LucideIcon> = {
  index: House,
  tools: LayoutGrid,
  settings: SlidersHorizontal
};

const LABELS: Record<string, string> = {
  index: "Home",
  tools: "Tools",
  settings: "Settings"
};

/**
 * Bottom navigation yang stabil: tiap tab punya sel seluas sama dan latar pil
 * yang selalu dirender (transparan saat tidak aktif). Tidak ada perubahan
 * ukuran atau animasi scale saat berpindah tab.
 */
export function BottomTabBar({ state, navigation, insets }: BottomTabBarProps) {
  const onHeightChange = useContext(BottomTabBarHeightCallbackContext);
  const c = useThemeColors();

  const activeBackground = c.isDark ? palette.burgundy : palette.coralSoft;
  const activeForeground = c.isDark ? palette.coral : palette.burgundy;

  return (
    <View
      onLayout={(event) => onHeightChange?.(event.nativeEvent.layout.height)}
      style={{
        backgroundColor: c.background,
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: Math.max(insets.bottom, 8)
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderRadius: 999,
          borderWidth: 1,
          borderColor: c.border,
          backgroundColor: c.surface,
          padding: 6
        }}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const Icon = ICONS[route.name] ?? House;
          const label = LABELS[route.name] ?? route.name;
          const foreground = focused ? activeForeground : c.muted;

          const onPress = () => {
            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              onPress={onPress}
              style={{
                flex: 1,
                height: 52,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 999,
                backgroundColor: focused ? activeBackground : "transparent"
              }}
            >
              <Icon color={foreground} size={21} strokeWidth={focused ? 2.5 : 2} />
              <Text style={{ marginTop: 2, fontSize: 10, fontWeight: "800", color: foreground }}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
