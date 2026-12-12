import "../../global.css";
import { Stack, useNavigationContainerRef, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { Animated, Appearance, BackHandler, Platform, Text, View } from "react-native";
import { useColorScheme as useNativeWindColorScheme } from "nativewind";
import * as SplashScreen from "expo-splash-screen";
import Constants from "expo-constants";
import { useThemeStore } from "../theme/theme-store";
import { DialogHost } from "../components/feedback/DialogHost";
import { ExitConfirmation } from "../components/feedback/ExitConfirmation";
import { ReleaseNotice } from "../components/feedback/ReleaseNotice";
import { ConsentGate } from "../components/consent/ConsentGate";
import { useReleaseCheck } from "../features/releases/use-release-check";
import { useDialogStore } from "../components/feedback/dialog-store";
import { useExitConfirmStore } from "../components/feedback/exit-confirm-store";
import { useConsentStore } from "../features/consent/consent-store";
import { useReducedMotion } from "../hooks/use-press-scale";
import { DockKeyMark, RillkuBadge } from "../components/branding/Logo";
import { palette } from "../theme/tokens";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);
// `setOptions` tidak didukung di Expo Go; hanya dipakai pada build asli.
if (Constants.appOwnership !== "expo") {
  SplashScreen.setOptions({ duration: 300, fade: true });
}

export default function RootLayout() {
  const hydrate = useThemeStore((state) => state.hydrate);
  const hydrated = useThemeStore((state) => state.hydrated);
  const hydrateConsent = useConsentStore((state) => state.hydrate);
  const mode = useThemeStore((state) => state.mode);
  const { colorScheme, setColorScheme } = useNativeWindColorScheme();
  // Sumber tunggal untuk kelas `dark:` dan style inline. NativeWind sudah
  // mengembalikan skema sistem bila pengguna memilih "Ikuti sistem".
  const resolved = colorScheme === "dark" ? "dark" : "light";
  const reducedMotion = useReducedMotion();
  const navigationRef = useNavigationContainerRef();
  const pathname = usePathname();

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const onBack = () => {
      if (useExitConfirmStore.getState().visible) return true;
      if (useDialogStore.getState().current) return true;
      if (navigationRef.current?.canGoBack()) return false;
      useExitConfirmStore.getState().show();
      return true;
    };
    const subscription = BackHandler.addEventListener("hardwareBackPress", onBack);
    return () => subscription.remove();
  }, [navigationRef, pathname]);

  useReleaseCheck(hydrated);

  const [showSplash, setShowSplash] = useState(true);
  const opacity = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    void hydrate();
    void hydrateConsent();
  }, [hydrate, hydrateConsent]);

  useEffect(() => {
    if (!hydrated) return;
    // Kirim mode mentah ("system" tetap system), bukan hasil resolve. Jika
    // mengirim hasil resolve, pilihan "Ikuti sistem" akan terkunci dan tidak
    // mengikuti perubahan tema Android setelah aplikasi dibuka.
    try {
      setColorScheme(mode);
    } catch {
      // Fallback untuk bundle lama yang masih mengompilasi `dark:` sebagai
      // media query. Tetap satu sumber dengan React Native (Appearance).
      Appearance.setColorScheme(
        mode === "system" ? ("unspecified" as Parameters<typeof Appearance.setColorScheme>[0]) : mode
      );
    }
  }, [hydrated, mode, setColorScheme]);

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
        <Stack.Screen name="tools/remove-bg" options={{ animation: reducedMotion ? "none" : "slide_from_right" }} />
      </Stack>
      <DialogHost />
      <ExitConfirmation />
      <ReleaseNotice />
      <ConsentGate />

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
          <DockKeyMark size={124} radius={34} />
          <Text className="mt-5 text-[30px] font-extrabold text-brand-burgundy dark:text-dark-text">DockKey</Text>
          <View className="mt-4">
            <RillkuBadge width={58} />
          </View>
          <Text className="mt-3 text-[10px] font-extrabold uppercase tracking-[3px] text-light-muted dark:text-dark-muted">
            Tools by RillKU
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}
