import { Text } from "react-native";
import { PressableScale } from "./PressableScale";
import { palette } from "../../theme/tokens";

/** Kartu unggulan Home: permukaan coral penuh, teks gelap. */
export function HeroCard({
  label,
  title,
  subtitle,
  onPress
}: {
  label?: string;
  title: string;
  subtitle: string;
  onPress?: () => void;
}) {
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      className="overflow-hidden rounded-hero p-5"
      style={{ backgroundColor: palette.coral }}
    >
      {label ? (
        <Text className="text-[10px] font-extrabold uppercase tracking-[1.5px]" style={{ color: "#7A3A2E" }}>
          {label}
        </Text>
      ) : null}
      <Text className="mt-2 text-[26px] font-extrabold leading-8" style={{ color: "#3A2020" }} numberOfLines={2}>
        {title}
      </Text>
      <Text className="mt-1.5 text-[13px] leading-5" style={{ color: "#5C3230" }} numberOfLines={2}>
        {subtitle}
      </Text>
    </PressableScale>
  );
}
