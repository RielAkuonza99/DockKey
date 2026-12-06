import Constants from "expo-constants";
import { Platform } from "react-native";

const config = Constants.expoConfig;

function clean(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

/**
 * Single source of truth for the version shown in the app.
 * `nativeAppVersion` / `nativeBuildVersion` reflect the values injected at
 * build time (including EAS remote version increments); `expoConfig` is the
 * fallback for Expo Go and development clients.
 */
export function getAppVersion(): { version: string; build: string } {
  const version =
    clean(Constants.nativeAppVersion) ?? clean(config?.version) ?? "—";
  const build =
    clean(Constants.nativeBuildVersion) ??
    clean(Platform.OS === "android" ? config?.android?.versionCode : config?.ios?.buildNumber) ??
    "—";
  return { version, build };
}

export function formatAppVersion(info = getAppVersion()): string {
  return info.build === "—" ? info.version : `${info.version} (${info.build})`;
}
