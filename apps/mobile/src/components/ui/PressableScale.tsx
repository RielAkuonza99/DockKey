import type { StyleProp, ViewStyle } from "react-native";
import { Pressable } from "react-native";
import type { PressableProps } from "react-native";
import { usePressScale } from "../../hooks/use-press-scale";

type Props = Omit<PressableProps, "style"> & {
  className?: string;
  style?: StyleProp<ViewStyle>;
  min?: number;
};

export function PressableScale({ className, style, min, onPressIn, onPressOut, ...rest }: Props) {
  const press = usePressScale(min);
  return (
    <Pressable
      {...rest}
      className={className}
      style={[style, press.style]}
      onPressIn={(event) => {
        press.onPressIn();
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        press.onPressOut();
        onPressOut?.(event);
      }}
    />
  );
}
