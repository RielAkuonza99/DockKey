import "../../global.css";
import { Stack, useNavigationContainerRef, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "nativewind";
import { useEffect, useRef, useState } from "react";
import { Animated, BackHandler, Image, Platform, Text, View } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme as useSystemColorScheme } from "react-native";
import { useThemeStore, resolveTheme } from "../theme/theme-store";
import { DialogHost } from "../components/feedback/DialogHost";
import { ExitConfirmation } from "../components/feedback/ExitConfirmation";
import { UpdatePrompt } from "../components/feedback/UpdatePrompt";
import { useDialogStore } from "../components/feedback/dialog-store";
import { useExitConfirmStore } from "../components/feedback/exit-confirm-store";
import { useUpdatePromptStore } from "../features/updates/update-prompt-store";
import { useUpdateChecker } from "../features/updates/use-update-checker";
import { useReducedMotion } from "../hooks/use-press-scale";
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
  const reducedMotion = useReducedMotion();
  const navigationRef = useNavigationContainerRef();
  const pathname = usePathname();

  useUpdateChecker(hydrated);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const onBack = () => {
      if (useExitConfirmStore.getState().visible) return true;
      if (useDialogStore.getState().current || useUpdatePromptStore.getState().phase !== "hidden") return true;
      if (navigationRef.current?.canGoBack()) return false;
      useExitConfirmStore.getState().show();
      return true;
    };
    const subscription = BackHandler.addEventListener("hardwareBackPress", onBack);
    return () => subscription.remove();
  }, [navigationRef, pathname]);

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

    const finish = () => setShowSplash(false);
    const timer = setTimeout(() => {
      if (reducedMotion) {
        finish();
        return;
      }
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 240, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -16, duration: 240, useNativeDriver: true })
      ]).start(finish);
    }, 620);

    return () => clearTimeout(timer);
  }, [hydrated, opacity, translateY, reducedMotion]);

  return (
    <View className="flex-1 bg-light-background dark:bg-dark-background">
      <StatusBar style={resolved === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: reducedMotion ? "none" : "slide_from_right",
          animationDuration: reducedMotion ? 0 : 260,
          contentStyle: { backgroundColor: resolved === "dark" ? palette.dark.background : palette.light.background }
        }}
      >
        <Stack.Screen
          name="(tabs)"
          options={{ animation: reducedMotion ? "none" : "fade", animationDuration: reducedMotion ? 0 : 200 }}
        />
      </Stack>
      <DialogHost />
      <ExitConfirmation />
      <UpdatePrompt />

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
          <Image
            source={require("../../assets/mascot.png")}
            style={{ width: 132, height: 132 }}
            resizeMode="contain"
            accessibilityLabel="Maskot DockKey"
          />
          <Text className="mt-3 text-3xl font-extrabold text-light-text dark:text-dark-text">DockKey</Text>
          <Image
            source={require("../../assets/rillku-logo.png")}
            style={{
              width: 96,
              height: 30,
              marginTop: 14,
              tintColor: resolved === "dark" ? palette.cream : palette.burgundy
            }}
            resizeMode="contain"
            accessibilityLabel="RillKU"
          />
          <Text className="mt-2 text-[10px] font-extrabold uppercase tracking-[3px] text-light-muted dark:text-dark-muted">
            Tools by RillKU
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}
