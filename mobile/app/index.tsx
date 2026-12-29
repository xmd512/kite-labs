import { MOOD_LABEL } from "@kite/domain/describe";
import type { PhoneFilter } from "@kite/domain/find";
import { MOODS } from "@kite/domain/place";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { previewSky, useSky } from "@/sky";
import { Body, GUTTER, Header, INK, PALE, Screen, Title } from "@/ui";

const PHONE_OPTIONS: { value: PhoneFilter; label: string }[] = [
  { value: "any", label: "Any rule" },
  { value: "discouraged", label: "Better without it" },
  { value: "somewhere", label: "Phone-free in places" },
  { value: "fully", label: "Phone-free" },
];

export default function Home() {
  useSky("home");
  const router = useRouter();
  const [phone, setPhone] = useState<PhoneFilter>("any");
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.205, height * 0.105);

  return (
    <Screen>
      <Header home />
      <ScrollView contentContainerStyle={styles.page} bounces={false}>
        <View>
          <Body bold accessibilityRole="header" style={styles.question}>
            What do you need tonight, Austin?
          </Body>
          {MOODS.map((mood) => (
            <Pressable
              key={mood}
              accessibilityRole="button"
              onPressIn={() => previewSky(mood)}
              onPressOut={() => previewSky("dusk")}
              onPress={() => {
                void Haptics.selectionAsync();
                router.push({ pathname: "/tonight/[mood]", params: { mood, phone } });
              }}
            >
              <Title size={size} accessibilityRole="none">
                {MOOD_LABEL[mood]}
              </Title>
            </Pressable>
          ))}
        </View>
        <View>
          <Body bold style={{ marginBottom: 8 }}>
            And your phone?
          </Body>
          <View accessibilityRole="radiogroup" style={styles.options}>
            {PHONE_OPTIONS.map(({ value, label }) => {
              const checked = value === phone;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked }}
                  aria-checked={checked}
                  onPress={() => setPhone(value)}
                  style={[styles.option, checked && { backgroundColor: INK }]}
                >
                  <Body bold style={checked && { color: PALE }}>
                    {label}
                  </Body>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: "space-between", gap: 28, paddingHorizontal: GUTTER, paddingBottom: 16 },
  question: { fontSize: 20, lineHeight: 28, marginBottom: 6 },
  options: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  option: { minHeight: 44, justifyContent: "center", paddingHorizontal: 15, borderWidth: 2, borderColor: INK, borderRadius: 22 },
});
