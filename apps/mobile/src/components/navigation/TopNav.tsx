import { Image, Pressable, Text, View } from "react-native";
import { Clock3 } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useThemeColors } from "../../theme/use-theme-colors";

export function TopNav() {
  const router = useRouter();
  const c = useThemeColors();

  return (
    <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
      <View className="flex-row items-center">
        <View className="h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-light-border bg-light-surface dark:border-dark-border dark:bg-dark-surface">
          <Image
            source={require("../../../assets/mascot.png")}
            style={{ width: 36, height: 36 }}
            resizeMode="contain"
            accessibilityLabel="Maskot RillKU"
          />
        </View>
        <View className="ml-2.5">
          <Text className="text-[17px] font-extrabold leading-5 tracking-[-0.4px] text-light-text dark:text-dark-text">
            DockKey
          </Text>
          <Text className="text-[9px] font-extrabold uppercase tracking-[2.5px] text-light-muted dark:text-dark-muted">
            by RillKU
          </Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Riwayat aktivitas"
        onPress={() => router.push("/history" as never)}
        className="h-10 w-10 items-center justify-center rounded-full border border-light-border bg-light-surface active:opacity-80 dark:border-dark-border dark:bg-dark-surface"
      >
        <Clock3 color={c.text} size={18} />
      </Pressable>
    </View>
  );
}
