import * as Updates from "expo-updates";

export type UpdatePhase =
  | "disabled"
  | "idle"
  | "checking"
  | "available"
  | "downloading"
  | "ready"
  | "upToDate"
  | "error"
  | "restarting";

/**
 * Status OTA yang sudah dinormalisasi untuk UI.
 * Sumber kebenaran tetap state machine native `expo-updates`.
 */
export function useUpdateStatus() {
  const state = Updates.useUpdates();

  let phase: UpdatePhase;
  if (!Updates.isEnabled) {
    phase = "disabled";
  } else if (state.isRestarting) {
    phase = "restarting";
  } else if (state.isChecking) {
    phase = "checking";
  } else if (state.isDownloading) {
    phase = "downloading";
  } else if (state.isUpdatePending) {
    phase = "ready";
  } else if (state.downloadError || state.checkError) {
    phase = "error";
  } else if (state.isUpdateAvailable) {
    phase = "available";
  } else if (state.lastCheckForUpdateTimeSinceRestart) {
    phase = "upToDate";
  } else {
    phase = "idle";
  }

  return {
    ...state,
    phase,
    error: state.downloadError ?? state.checkError ?? null,
    progress: state.downloadProgress ?? null
  };
}
