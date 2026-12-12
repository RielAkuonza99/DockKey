import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { DockKeyMark } from "../branding/Logo";

/** Header tab: logo DockKey + judul + subjudul, sesuai desain Figma. */
export function LogoHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View className="flex-row items-center px-5 pb-1 pt-3">
      <DockKeyMark size={40} />
      <View className="ml-3 flex-1">
        <Text className="text-[17px] font-extrabold leading-5 text-brand-burgundy dark:text-dark-text">{title}</Text>
        {subtitle ? <Text className="mt-0.5 text-[11px] text-light-muted dark:text-dark-muted">{subtitle}</Text> : null}
      </View>
      {right ? <View className="ml-2">{right}</View> : null}
    </View>
  );
}
