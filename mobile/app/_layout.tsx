import { HankenGrotesk_400Regular } from "@expo-google-fonts/hanken-grotesk/400Regular";
import { HankenGrotesk_600SemiBold } from "@expo-google-fonts/hanken-grotesk/600SemiBold";
import { useFonts } from "expo-font";
import { DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { View } from "react-native";
import { Sky } from "@/sky";

// The navigator would otherwise paint its own background over the sky.
const CLEAR = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: "transparent" } };

void SplashScreen.preventAutoHideAsync();

export default function Layout() {
  const [loaded, error] = useFonts({
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- how Metro loads a font file
    Anybody: require("../../assets/anybody-800.ttf"),
    HankenGrotesk_400Regular,
    HankenGrotesk_600SemiBold,
  });
  const ready = loaded || error !== null; // Without its fonts the app still works, in the system font.
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <View style={{ flex: 1 }}>
      <Sky />
      <StatusBar style="dark" />
      {/* Clear screens over one sky, so the sun carries on from one to the next. */}
      <ThemeProvider value={CLEAR}>
        <Stack screenOptions={{ headerShown: false, animation: "fade", contentStyle: { backgroundColor: "transparent" } }} />
      </ThemeProvider>
    </View>
  );
}
