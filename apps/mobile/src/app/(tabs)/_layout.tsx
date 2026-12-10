import { Tabs } from "expo-router";
import { Dimensions, Easing } from "react-native";
import type { BottomTabSceneStyleInterpolator } from "expo-router/build/react-navigation/bottom-tabs/types";
import { BottomTabBar } from "../../components/navigation/BottomTabBar";
import { useReducedMotion } from "../../hooks/use-press-scale";

/**
 * Geser harian antar tab: layar masuk dari sisi dan layar keluar ke sisi
 * berlawanan. `shift` bawaan cuma menggeser 50px, jadi terasa kaku.
 */
const slideDistance = Dimensions.get("window").width;

const horizontalSlide: BottomTabSceneStyleInterpolator = ({ current }) => {
  const { progress } = current;
  return {
    sceneStyle: {
      opacity: progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
      transform: [
        {
          translateX: progress.interpolate({
            inputRange: [-1, 0, 1],
            outputRange: [-slideDistance, 0, slideDistance]
          })
        }
      ]
    }
  };
};

export default function TabLayout() {
  const reducedMotion = useReducedMotion();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: reducedMotion ? "none" : "shift",
        transitionSpec: reducedMotion
          ? undefined
          : { animation: "timing", config: { duration: 300, easing: Easing.out(Easing.cubic) } },
        sceneStyleInterpolator: reducedMotion ? undefined : horizontalSlide
      }}
      tabBar={(props) => <BottomTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="tools" options={{ title: "Tools" }} />
      <Tabs.Screen name="settings" options={{ title: "Settings" }} />
    </Tabs>
  );
}
