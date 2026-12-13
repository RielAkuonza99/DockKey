-- DockKey 3.0: Android support is now 9 (API 28) – 15 (API 35).
-- New release rows default to minSdk 28; existing rows keep their recorded value
-- because the published APK metadata must stay historically accurate.
ALTER TABLE "releases" ALTER COLUMN "min_sdk" SET DEFAULT 28;
