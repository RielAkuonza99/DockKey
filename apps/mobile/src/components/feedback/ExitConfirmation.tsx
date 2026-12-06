import { BackHandler, Modal, Text, View } from "react-native";
import { LogOut, ShieldCheck } from "lucide-react-native";
import { PressableScale } from "../ui/PressableScale";
import { palette } from "../../theme/tokens";
import { useExitConfirmStore } from "./exit-confirm-store";

/** Shown only when Android Back is pressed on the root screen. */
export function ExitConfirmation() {
  const visible = useExitConfirmStore((state) => state.visible);
  const hide = useExitConfirmStore((state) => state.hide);

  if (!visible) return null;

  function exit() {
    hide();
    BackHandler.exitApp();
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={hide}>
      <View className="flex-1 items-center justify-center bg-black/60 px-7">
        <View className="w-full rounded-[28px] bg-light-surface p-6 dark:bg-dark-surface">
          <View
            className="mb-4 h-14 w-14 items-center justify-center rounded-2xl"
            style={{ backgroundColor: palette.coralSoft }}
          >
            <ShieldCheck color={palette.burgundy} size={26} />
          </View>
          <Text className="text-xl font-extrabold text-light-text dark:text-dark-text">Keluar dari DockKey?</Text>
          <Text className="mt-2 text-sm leading-6 text-light-muted dark:text-dark-muted">
            Riwayat dan preferensimu tetap tersimpan di perangkat. Pilih tetap di aplikasi kalau belum selesai.
          </Text>

          <View className="mt-6 flex-row gap-3">
            <PressableScale
              accessibilityRole="button"
              onPress={hide}
              className="h-12 flex-1 items-center justify-center rounded-control border border-light-border dark:border-dark-border"
            >
              <Text className="font-bold text-light-text dark:text-dark-text">Tetap di aplikasi</Text>
            </PressableScale>
            <PressableScale
              accessibilityRole="button"
              onPress={exit}
              className="h-12 flex-1 flex-row items-center justify-center rounded-control"
              style={{ backgroundColor: palette.coral }}
            >
              <LogOut color="#3A2020" size={16} />
              <Text className="ml-2 font-extrabold text-[#3A2020]">Keluar</Text>
            </PressableScale>
          </View>
        </View>
      </View>
    </Modal>
  );
}
