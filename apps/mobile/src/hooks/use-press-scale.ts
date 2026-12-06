import { AccessibilityInfo, Animated, Easing } from "react-native";
import { useEffect, useRef, useState } from "react";

/** Tracks the OS "reduce motion" setting and keeps it current. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (mounted) setReduced(value);
      })
      .catch(() => undefined);

    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", (value) => {
      if (mounted) setReduced(value);
    });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return reduced;
}

/**
 * Tactile feedback for touch interactions. Uses transform/opacity only and
 * resolves instantly when the user prefers reduced motion.
 */
export function usePressScale(min = 0.97) {
  const scale = useRef(new Animated.Value(1)).current;
  const reduced = useReducedMotion();

  function animate(toValue: number, duration: number) {
    if (reduced) {
      scale.setValue(1);
      return;
    }
    Animated.timing(scale, {
      toValue,
      duration,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true
    }).start();
  }

  return {
    style: { transform: [{ scale }] } as const,
    onPressIn: () => animate(min, 110),
    onPressOut: () => animate(1, 170)
  };
}
