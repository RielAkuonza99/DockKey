import { AccessibilityInfo } from "react-native";
import { useEffect, useState } from "react";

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
 * Tactile feedback for touch interactions. Keeps the scale as a plain number
 * so it can be passed to a regular Pressable — React Native 0.85 validates
 * transform values strictly and rejects Animated.Value objects on non-animated
 * components. Resolves instantly when the user prefers reduced motion.
 */
export function usePressScale(min = 0.97) {
  const reduced = useReducedMotion();
  const [pressed, setPressed] = useState(false);
  const scale = pressed && !reduced ? min : 1;

  return {
    style: { transform: [{ scale }] } as const,
    onPressIn: () => setPressed(true),
    onPressOut: () => setPressed(false)
  };
}