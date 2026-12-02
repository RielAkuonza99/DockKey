import { Pressable, Text, View } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useThemeColors } from "../../theme/use-theme-colors";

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
  const c = useThemeColors();

  return (
    <View className="flex-row items-center pb-5 pt-2">
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          onPress={onBack ?? (() => router.back())}
          className="mr-3 h-10 w-10 items-center justify-center rounded-full border border-light-border bg-light-surface dark:border-dark-border dark:bg-dark-surface"
        >
          <ChevronLeft color={c.text} size={20} />
        </Pressable>
      ) : null}
      <View className="flex-1">
        <Text className="text-[24px] font-extrabold leading-7 tracking-[-0.4px] text-light-text dark:text-dark-text">
          {title}
        </Text>
        {subtitle ? <Text className="mt-1 text-xs text-light-muted dark:text-dark-muted">{subtitle}</Text> : null}
      </View>
      {right ?? null}
    </View>
  );
}
