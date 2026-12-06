import { Text, View } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useColorScheme } from "nativewind";
import { PressableScale } from "./PressableScale";
import { palette } from "../../theme/tokens";

export function AppHeader({
  title,
  subtitle,
  back = true,
  onBack,
  right
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const iconColor = colorScheme === "dark" ? palette.dark.text : palette.ink;

  return (
    <View className="flex-row items-center pb-4 pt-2">
      {back ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          onPress={onBack ?? (() => router.back())}
          className="mr-3 h-10 w-10 items-center justify-center rounded-2xl border border-light-border bg-light-surface dark:border-dark-border dark:bg-dark-surface"
        >
          <ChevronLeft color={iconColor} size={20} />
        </PressableScale>
      ) : null}
      <View className="flex-1">
        <Text className="text-2xl font-extrabold text-light-text dark:text-dark-text">{title}</Text>
        {subtitle ? <Text className="mt-1 text-xs text-light-muted dark:text-dark-muted">{subtitle}</Text> : null}
      </View>
      {right ?? null}
    </View>
  );
}
