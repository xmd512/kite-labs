import { Link } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, type TextProps, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const INK = "#10152b";
export const PALE = "#f3efe4";
export const GUTTER = 20;
/** The dark that each sky falls to. */
export const NIGHT = { heat: "#2b0f06", quiet: "#0e1f18", move: "#081536", work: "#291d02", company: "#2e0a18" };

/** Display type. It is already huge, so it grows a little with the text size setting, not without limit. */
export function Title({ size, style, ...props }: TextProps & { size: number }) {
  return (
    <Text
      accessibilityRole="header"
      maxFontSizeMultiplier={1.25}
      {...props}
      style={[{ fontFamily: "Anybody", fontSize: size, lineHeight: size * 0.98, letterSpacing: size * -0.02, color: INK }, style]}
    />
  );
}

export function Body({ bold, style, ...props }: TextProps & { bold?: boolean }) {
  return <Text {...props} style={[styles.body, bold && styles.bold, style]} />;
}

export function Button({ children, onPress, ink, grow }: { children: string; onPress: () => void; ink?: boolean; grow?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, ink && { backgroundColor: INK }, grow && { flexGrow: 1 }, pressed && { opacity: 0.75 }]}
    >
      <Text maxFontSizeMultiplier={1.4} style={[styles.buttonText, ink && { color: PALE }]}>
        {children}
      </Text>
    </Pressable>
  );
}

export function TextButton({ children, onPress, color = INK }: { children: string; onPress: () => void; color?: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.link} hitSlop={6}>
      <Body bold style={{ color, textDecorationLine: "underline" }}>
        {children}
      </Body>
    </Pressable>
  );
}

export function Screen({ children }: { children: ReactNode }) {
  const { top, bottom } = useSafeAreaInsets();
  return <View style={{ flex: 1, paddingTop: top, paddingBottom: bottom }}>{children}</View>;
}

export function Header({ home }: { home?: boolean }) {
  return (
    <View style={styles.header}>
      <Link href="/" dismissTo accessibilityLabel="Kite, start again" style={styles.brand}>
        Kite
      </Link>
      {home && (
        <Link href="/all" style={styles.headerLink}>
          All places
        </Link>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { fontFamily: "HankenGrotesk_400Regular", fontSize: 17, lineHeight: 25, color: INK },
  bold: { fontFamily: "HankenGrotesk_600SemiBold" },
  button: { minHeight: 56, paddingHorizontal: 26, paddingVertical: 12, borderRadius: 28, backgroundColor: PALE, alignItems: "center", justifyContent: "center" },
  buttonText: { fontFamily: "Anybody", fontSize: 22, color: INK },
  link: { minHeight: 44, justifyContent: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: GUTTER, minHeight: 52 },
  brand: { fontFamily: "Anybody", fontSize: 28, lineHeight: 44, color: INK },
  headerLink: { fontFamily: "HankenGrotesk_600SemiBold", fontSize: 17, lineHeight: 44, color: INK, textDecorationLine: "underline" },
});
