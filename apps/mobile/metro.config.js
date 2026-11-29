const { getDefaultConfig } = require("expo/metro-config");

let config = getDefaultConfig(__dirname);

try {
  const { withNativeWind } = require("nativewind/metro");
  config = withNativeWind(config, { input: "./global.css" });
} catch (error) {
  // NativeWind pulls in a platform-specific lightningcss binary. Some host
  // environments (e.g. Termux/Android) cannot load it, which would crash EAS
  // CLI's local Metro config validation before the cloud build even starts.
  // The cloud builder uses a supported platform, so styling still applies there.
  console.warn(
    "[metro.config] nativewind unavailable on this host, using base Expo config:",
    error && error.message ? error.message : error
  );
}

module.exports = config;
