export const APP_PACKAGE = "com.dockkey.app";
export const APP_SCHEME = "dockkey";

function isAndroid() {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent ?? "");
}

/** Deep link resmi DockKey. Di Android memakai intent agar terkunci ke package produksi. */
export function getAppLaunchUrl() {
  const target = `open?source=web&ts=${Date.now()}`;
  if (isAndroid()) {
    return `intent://${target}#Intent;scheme=${APP_SCHEME};package=${APP_PACKAGE};end`;
  }
  return `${APP_SCHEME}://${target}`;
}

function parseVersion(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  const parts = value.trim().replace(/^v/i, "").split(/[.\-]/);
  const numbers = parts.map((part) => Number.parseInt(part, 10));
  return numbers.every((part) => Number.isFinite(part)) ? numbers : null;
}

/** true hanya bila versi terpasang benar-benar lebih lama dari versi rilis. */
export function isOlderVersion(current, target) {
  const currentParts = parseVersion(current);
  const targetParts = parseVersion(target);
  if (!currentParts || !targetParts) return false;
  const length = Math.max(currentParts.length, targetParts.length);
  for (let index = 0; index < length; index += 1) {
    const left = currentParts[index] ?? 0;
    const right = targetParts[index] ?? 0;
    if (left < right) return true;
    if (left > right) return false;
  }
  return false;
}
