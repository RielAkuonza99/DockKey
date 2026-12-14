/**
 * Android build-time optimizations that keep the APK lean.
 *
 * 1. `android.enableResourceOptimizations` — lets AGP flatten and rename
 *    resources, so unused drawables/strings drop out and `resources.arsc`
 *    shrinks.
 * 2. `android.nonTransitiveRClass` — smaller generated R classes, which trims
 *    the DEX.
 * 3. `resourceConfigurations` — the app ships Indonesian copy inside the JS
 *    bundle, so the Android resources only need English and Indonesian.
 *    Dropping the other locales cuts a large slice of `resources.arsc`.
 *
 * Nothing here changes app behaviour; it only affects what gets packaged.
 */
const { withAppBuildGradle, withGradleProperties } = require("expo/config-plugins");

const EXTRA_GRADLE_PROPERTIES = {
  "android.enableResourceOptimizations": "true",
  "android.nonTransitiveRClass": "true"
};

/** Locales that Android resources are actually needed for. */
const RESOURCE_LOCALES = ["en", "in"];

function withGradleFlags(config) {
  return withGradleProperties(config, (cfg) => {
    const entries = cfg.modResults.filter(
      (item) => item.type !== "property" || !(item.key in EXTRA_GRADLE_PROPERTIES)
    );
    for (const [key, value] of Object.entries(EXTRA_GRADLE_PROPERTIES)) {
      entries.push({ type: "property", key, value });
    }
    cfg.modResults = entries;
    return cfg;
  });
}

function withResourceLocales(config) {
  return withAppBuildGradle(config, (cfg) => {
    const contents = cfg.modResults.contents;
    if (typeof contents !== "string" || contents.includes("resourceConfigurations")) return cfg;
    const list = RESOURCE_LOCALES.map((locale) => `"${locale}"`).join(", ");
    cfg.modResults.contents = contents.replace(
      /defaultConfig\s*\{/,
      `defaultConfig {\n        resourceConfigurations += [${list}]`
    );
    return cfg;
  });
}

module.exports = function withAndroidOptimizations(config) {
  return withResourceLocales(withGradleFlags(config));
};
