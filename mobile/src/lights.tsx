import * as Brightness from "expo-brightness";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Animated, AppState, Easing, Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCalm, useVoiceOver } from "./calm";
import { FADE_MS, screenLevel, WAIT_MS } from "./evening";
import { Body, Button, Title } from "./ui";

type State = "lit" | "fading" | "dark";

/**
 * Turns the real screen down. iOS keeps the new level after you leave an app, so
 * it is always put back: on waking, on leaving the card and on leaving the app.
 */
function useScreen() {
  const before = useRef<number>(undefined);
  const turn = useRef(0); // Goes up on every restore, so a dim still on its way knows it is too late.
  const restore = useCallback(async () => {
    turn.current += 1;
    const level = before.current;
    before.current = undefined;
    if (level !== undefined) await Brightness.setBrightnessAsync(level).catch(() => {});
  }, []);
  const dim = useCallback(async (elapsed: number) => {
    const mine = turn.current;
    try {
      if (!(await Brightness.isAvailableAsync())) return;
      const level = await Brightness.getBrightnessAsync();
      if (mine !== turn.current) return;
      before.current ??= level;
      await Brightness.setBrightnessAsync(screenLevel(before.current, elapsed));
    } catch {
      // The black shade alone is enough.
    }
  }, []);
  useEffect(() => () => void restore(), [restore]);
  return { dim, restore };
}

export function Lights({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>("lit");
  const [keep, setKeep] = useState(false);
  const [touches, setTouches] = useState(0);
  const [shade] = useState(() => new Animated.Value(0));
  const calm = useCalm();
  const voiceOver = useVoiceOver();
  const { dim, restore } = useScreen();
  const { top, bottom } = useSafeAreaInsets();
  const automatic = !keep && !calm && !voiceOver;

  useEffect(() => {
    if (state !== "lit" || !automatic) return;
    const timer = setTimeout(() => setState("fading"), WAIT_MS);
    return () => clearTimeout(timer);
  }, [state, automatic, touches]);

  useEffect(() => {
    if (state === "lit") {
      shade.setValue(0);
      void restore();
    }
    if (state === "dark") {
      void dim(FADE_MS);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
    }
    if (state !== "fading") return;
    const fade = Animated.timing(shade, { toValue: 1, duration: FADE_MS, easing: Easing.in(Easing.quad), useNativeDriver: true });
    fade.start(({ finished }) => finished && setState("dark"));
    const started = Date.now();
    const steps = setInterval(() => void dim(Date.now() - started), 400);
    return () => {
      clearInterval(steps);
      fade.stop();
    };
  }, [state, shade, dim, restore]);

  useEffect(() => {
    const change = AppState.addEventListener("change", (next) => {
      if (next !== "active") setState((now) => (now === "fading" ? "lit" : now));
      if (next !== "active") void restore();
    });
    return () => change.remove();
  }, [restore]);

  // Any touch means the card is still in use, so the wait starts again.
  const touched = () => {
    setTouches((count) => count + 1);
    setState((now) => (now === "fading" ? "lit" : now));
  };
  const wake = () => {
    setKeep(true);
    setState("lit");
  };

  return (
    <View style={{ flex: 1 }} onTouchStart={touched}>
      <ScrollView
        contentContainerStyle={[styles.page, { paddingTop: top + 8, paddingBottom: 16 }]}
        onScrollBeginDrag={touched}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: "#000", opacity: shade }]} />
      <View style={[styles.controls, { paddingBottom: Math.max(bottom, 12) }]}>
        {!keep && (
          <Button grow onPress={() => setKeep(true)}>
            Keep it lit
          </Button>
        )}
        <Button grow onPress={() => setState("dark")}>
          Turn it out
        </Button>
      </View>
      <Modal visible={state === "dark"} animationType="none" onRequestClose={wake} statusBarTranslucent>
        <StatusBar hidden />
        <Pressable accessibilityRole="button" accessibilityHint="Shows the card again" onPress={wake} style={styles.dark}>
          <Title size={40} accessibilityRole="none" style={styles.night}>
            Have a good night.
          </Title>
          <Body style={styles.night}>Tap for the card</Body>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 16 },
  controls: { flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingTop: 8 },
  dark: { flex: 1, backgroundColor: "#000", alignItems: "center", justifyContent: "center", gap: 10 },
  night: { color: "#8d8778", textAlign: "center" },
});
