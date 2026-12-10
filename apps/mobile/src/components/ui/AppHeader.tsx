import { Text, View } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { useRouter } from "expo-router";
import { PressableScale } from "./PressableScale";
import { useThemeColors } from "../../theme/use-theme-colors";

/** Judul halaman dengan tombol kembali polos, mengikuti desain Figma. */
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
    <View className="flex-row items-center pb-4 pt-1">
      {back ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          onPress={onBack ?? (() => router.back())}
          className="mr-1 h-9 w-9 items-center justify-center"
        >
          <ChevronLeft color={c.text} size={26} />
        </PressableScale>
      ) : null}
      <View className="flex-1">
        <Text className="text-[22px] font-extrabold leading-7 text-light-text dark:text-dark-text">{title}</Text>
        {subtitle ? <Text className="mt-0.5 text-[12px] text-light-muted dark:text-dark-muted">{subtitle}</Text> : null}
      </View>
      {right ?? null}
    </View>
  );
}
