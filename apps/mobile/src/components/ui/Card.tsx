import { PropsWithChildren } from "react";
import { View, ViewProps } from "react-native";

export function Card({ children, className = "", ...props }: PropsWithChildren<ViewProps & { className?: string }>) {
  return (
    <View
      className={`rounded-card border border-light-border bg-light-surface p-4 dark:border-dark-border dark:bg-dark-surface ${className}`}
      {...props}
    >
      {children}
    </View>
  );
}
