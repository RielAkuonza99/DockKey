import { View } from "react-native";
import { Tabs } from "expo-router";
import { BottomNav } from "../../components/navigation/BottomNav";

export default function TabLayout() {
  return (
    <View className="flex-1 bg-light-background dark:bg-dark-background">
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: "none" }
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Beranda" }} />
        <Tabs.Screen name="tools" options={{ title: "Tools" }} />
        <Tabs.Screen name="settings" options={{ title: "Pengaturan" }} />
      </Tabs>
      <BottomNav />
    </View>
  );
}
