import { PropsWithChildren, ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function Screen({
  children,
  scroll = true,
  padded = true,
  header,
  padBottom = 40
}: PropsWithChildren<{ scroll?: boolean; padded?: boolean; header?: ReactNode; padBottom?: number }>) {
  return (
    <SafeAreaView className="flex-1 bg-light-background dark:bg-dark-background" edges={["top"]}>
      {header}
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ padding: padded ? 20 : 0, paddingBottom: padBottom }}
        >
          {children}
        </ScrollView>
      ) : (
        <View className={`flex-1 ${padded ? "p-5" : ""}`}>{children}</View>
      )}
    </SafeAreaView>
  );
}
