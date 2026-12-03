const { expo } = require("./app.json");

/**
 * Varian build:
 * - production (default): com.dockkey.app, channel production
 * - preview (APP_VARIANT=preview): com.dockkey.app.preview, channel preview
 *
 * Identitas preview dipisah supaya APK uji bisa terpasang berdampingan dengan
 * APK production di perangkat yang sama.
 */
module.exports = () => {
  const isPreview = process.env.APP_VARIANT === "preview";

  return {
    ...expo,
    name: isPreview ? "DockKey Preview" : expo.name,
    scheme: isPreview ? "dockkey-preview" : expo.scheme,
    android: {
      ...expo.android,
      package: isPreview ? "com.dockkey.app.preview" : expo.android?.package
    },
    ios: {
      ...expo.ios,
      bundleIdentifier: isPreview ? "com.dockkey.app.preview" : expo.ios?.bundleIdentifier
    }
  };
};
