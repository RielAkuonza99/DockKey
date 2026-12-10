import { PropsWithChildren } from "react";
import { View, ViewProps } from "react-native";

/**
 * Kartu putih bersudut membulat. Sengaja tanpa bayangan/elevasi agar tetap
 * ringan di perangkat kelas bawah (hemat overdraw dan panas).
 */
export function Card({ children, className = "", ...props }: PropsWithChildren<ViewProps & { className?: string }>) {
  return (
    <View
      className={`rounded-card bg-light-surface p-4 dark:border dark:border-dark-border dark:bg-dark-surface ${className}`}
      {...props}
    >
      {children}
    </View>
  );
}