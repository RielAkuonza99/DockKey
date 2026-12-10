import { Pressable, Text, View } from "react-native";
import { Check, Monitor, Moon, Sun, type LucideIcon } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { useThemeStore, type ThemeMode } from "../../theme/theme-store";
import { palette } from "../../theme/tokens";

const options: { id: ThemeMode; title: string; description: string; icon: LucideIcon }[] = [
  { id: "light", title: "Terang", description: "Latar krem hangat dengan teks gelap.", icon: Sun },
  { id: "dark", title: "Gelap", description: "Latar gelap yang nyaman untuk malam.", icon: Moon },
  { id: "system", title: "Ikuti sistem", description: "Menyesuaikan pengaturan Android.", icon: Monitor }
];

export default function ThemeScreen() {
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);

  return (
    <Screen>
      <AppHeader title="Tema" subtitle="Sesuaikan tampilan DockKey" />

      <View className="gap-3">
        {options.map(({ id, title, description, icon: Icon }) => {
          const active = mode === id;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => void setMode(id)}
            >
              <Card
                className="flex-row items-center"
                style={active ? { borderColor: palette.coral, borderWidth: 1.5 } : undefined}
              >
                <View
                  className="h-11 w-11 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: active ? palette.coralSoft : palette.burgundySoft }}
                >
                  <Icon color={active ? palette.coral : palette.burgundy} size={20} />
                </View>
                <View className="ml-3.5 flex-1">
                  <Text className="text-[15px] font-bold text-light-text dark:text-dark-text">{title}</Text>
                  <Text className="mt-0.5 text-[12px] text-light-muted dark:text-dark-muted">{description}</Text>
                </View>
                {active ? (
                  <View className="h-6 w-6 items-center justify-center rounded-full bg-brand-coral">
                    <Check color="#3A2020" size={14} />
                  </View>
                ) : null}
              </Card>
            </Pressable>
          );
        })}
      </View>

      <Text className="mt-6 text-center text-[11px] leading-5 text-light-muted dark:text-dark-muted">
        Pilihan tema disimpan di perangkat dan langsung diterapkan tanpa memuat ulang aplikasi.
      </Text>
    </Screen>
  );
}
