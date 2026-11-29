import { Text, View } from "react-native";

export function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <View className="mb-3 mt-7 flex-row items-end justify-between">
      <Text className="text-lg font-extrabold text-light-text dark:text-dark-text">{title}</Text>
      {hint ? <Text className="text-xs font-semibold text-light-muted dark:text-dark-muted">{hint}</Text> : null}
    </View>
  );
}
