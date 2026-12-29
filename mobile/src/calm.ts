import { useEffect, useState } from "react";
import { AccessibilityInfo, Platform } from "react-native";

function useSetting(event: "reduceMotionChanged" | "screenReaderChanged", read: () => Promise<boolean>, initial: boolean) {
  const [on, setOn] = useState(initial);
  useEffect(() => {
    let current = true;
    void read().then((value) => current && setOn(value));
    const change = AccessibilityInfo.addEventListener(event, setOn);
    return () => {
      current = false;
      change.remove();
    };
  }, [event, read]);
  return on;
}

const readMotion = () => AccessibilityInfo.isReduceMotionEnabled();
// In the browser preview React Native always answers yes, because browsers won't say.
const readVoice = async () => Platform.OS !== "web" && (await AccessibilityInfo.isScreenReaderEnabled());

/** True when the person asked for less motion. */
export const useCalm = () => useSetting("reduceMotionChanged", readMotion, false);
/** True while VoiceOver is on. Nothing should change by itself while it reads. */
export const useVoiceOver = () => useSetting("screenReaderChanged", readVoice, false);
