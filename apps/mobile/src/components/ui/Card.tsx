import { PropsWithChildren } from "react";
import { View, ViewProps } from "react-native";

export function Card({
  children,
  className = "",
  padded = true,
  ...props
}: PropsWithChildren<ViewProps & { className?: string; padded?: boolean }>) {
  return (
    <View
      className={`rounded-card border border-light-border bg-light-surface dark:border-dark-border dark:bg-dark-surface ${
        padded ? "p-4" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </View>
  );
}
