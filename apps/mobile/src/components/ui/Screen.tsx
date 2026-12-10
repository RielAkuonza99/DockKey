import { PropsWithChildren, ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function Screen({
  children,
  scroll = true,
  padded = true,
  header,
  footer
}: PropsWithChildren<{ scroll?: boolean; padded?: boolean; header?: ReactNode; footer?: ReactNode }>) {
  return (
    <SafeAreaView className="flex-1 bg-light-background dark:bg-dark-background" edges={["top"]}>
      {header}
      {scroll ? (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            width: "100%",
            maxWidth: 720,
            alignSelf: "center",
            padding: padded ? 20 : 0,
            paddingBottom: 28
          }}
        >
          {children}
        </ScrollView>
      ) : (
        <View className={`flex-1 ${padded ? "p-5" : ""}`}>{children}</View>
      )}
      {footer}
    </SafeAreaView>
  );
}
