import "../../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "nativewind";
import { useEffect, useRef, useState } from "react";
import { Animated, Image, Text, View } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme as useSystemColorScheme } from "react-native";
import { useThemeStore, resolveTheme } from "../theme/theme-store";
import { DialogHost } from "../components/feedback/DialogHost";
import { UpdateBanner } from "../components/feedback/UpdateBanner";
import { useUpdateChecker } from "../features/updates/use-update-checker";
import { palette } from "../theme/tokens";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);
SplashScreen.setOptions({ duration: 300, fade: true });

export default function RootLayout() {
  const hydrate = useThemeStore((state) => state.hydrate);
  const hydrated = useThemeStore((state) => state.hydrated);
  const mode = useThemeStore((state) => state.mode);
  const system = useSystemColorScheme();
  const { setColorScheme } = useColorScheme();
  const resolved = resolveTheme(mode, system);

  useUpdateChecker(hydrated);

  const [showSplash, setShowSplash] = useState(true);
  const opacity = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    setColorScheme(resolved);
  }, [resolved, setColorScheme]);

  useEffect(() => {
    if (!hydrated) return;
    void SplashScreen.hideAsync().catch(() => undefined);

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 320, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -20, duration: 320, useNativeDriver: true })
      ]).start(({ finished }) => {
        if (finished) setShowSplash(false);
      });
    }, 700);

    return () => clearTimeout(timer);
  }, [hydrated, opacity, translateY]);

  return (
    <View className="flex-1 bg-light-background dark:bg-dark-background">
      <StatusBar style={resolved === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: resolved === "dark" ? palette.dark.background : palette.light.background }
        }}
      >
        <Stack.Screen name="(tabs)" options={{ animation: "none" }} />
        <Stack.Screen name="generator/[slug]" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="history" options={{ animation: "slide_from_right" }} />
      </Stack>
      <DialogHost />
      <UpdateBanner />

      {showSplash ? (
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: "center",
            justifyContent: "center",
            opacity,
            transform: [{ translateY }],
            backgroundColor: resolved === "dark" ? palette.dark.background : palette.light.background
          }}
        >
          <View className="h-32 w-32 items-center justify-center rounded-[36px] border border-light-border bg-light-surface dark:border-dark-border dark:bg-dark-surface">
            <Image
              source={require("../../assets/mascot.png")}
              style={{ width: 100, height: 100 }}
              resizeMode="contain"
              accessibilityLabel="Maskot DockKey"
            />
          </View>
          <Text className="mt-5 text-[32px] font-extrabold tracking-[-0.8px] text-light-text dark:text-dark-text">
            DockKey
          </Text>
          <View className="mt-2 h-1 w-8 rounded-pill bg-brand-accent" />
          <Image
            source={require("../../assets/rillku-logo.png")}
            style={{
              width: 92,
              height: 29,
              marginTop: 16,
              tintColor: resolved === "dark" ? palette.dark.text : palette.light.text
            }}
            resizeMode="contain"
            accessibilityLabel="RillKU"
          />
          <Text className="mt-2 text-[9px] font-extrabold uppercase tracking-[3px] text-light-muted dark:text-dark-muted">
            Tools by RillKU
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}
