import { Text, View } from "react-native";

export function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <View className="mb-3 mt-8 flex-row items-center justify-between">
      <View className="flex-row items-center">
        <View className="mr-2 h-1.5 w-1.5 rounded-full bg-brand-accent" />
        <Text className="text-[10px] font-extrabold uppercase tracking-[2.5px] text-light-muted dark:text-dark-muted">
          {title}
        </Text>
      </View>
      {hint ? (
        <Text className="text-[10px] font-bold uppercase tracking-[1px] text-light-muted dark:text-dark-muted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
