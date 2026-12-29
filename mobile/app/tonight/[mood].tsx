import { ACCESS_LABEL, costLine, MOOD_LABEL, PHONE_LABEL } from "@kite/domain/describe";
import { findPlaces, PHONE_FILTERS } from "@kite/domain/find";
import { MOODS } from "@kite/domain/place";
import { inThrees } from "@kite/domain/threes";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { places } from "@/places";
import { useSky } from "@/sky";
import { Body, Button, GUTTER, Header, INK, Screen, TextButton, Title } from "@/ui";

export default function Tonight() {
  const params = useLocalSearchParams<{ mood: string; phone?: string; set?: string }>();
  const mood = MOODS.find((known) => known === params.mood);
  const phone = PHONE_FILTERS.find((known) => known === params.phone) ?? "any";
  const set = Math.max(1, Number.parseInt(params.set ?? "1", 10) || 1);
  const router = useRouter();
  const { width } = useWindowDimensions();
  useSky("tonight", mood);
  if (!mood) return <Redirect href="/" />;

  const threes = inThrees(findPlaces(places, { mood, phone }));
  const current = threes[set - 1];
  const label = MOOD_LABEL[mood].toLowerCase();
  const go = (next: { phone: string; set: string }) =>
    router.push({ pathname: "/tonight/[mood]", params: { mood, ...next } });

  if (!current) {
    const seen = threes.length > 0;
    return (
      <Screen>
        <Header home />
        <View style={styles.end}>
          <Title size={64}>{seen ? "That’s all of Austin." : "Nothing that strict."}</Title>
          <Body style={styles.lead}>
            {seen
              ? "You’ve seen every place we’d send you. Go with one of those."
              : `We don’t know a place for ${label} with that phone rule yet.`}
          </Body>
          <Button ink onPress={() => go({ phone: seen ? phone : "any", set: "1" })}>
            {seen ? "See the first three again" : "Show any phone rule"}
          </Button>
        </View>
      </Screen>
    );
  }

  const count = ["One place", "Two places", "Three places"][current.length - 1];
  const panel = current.length === 1 ? width : width * 0.86;
  return (
    <Screen>
      <Header home />
      <Body bold accessibilityRole="header" style={styles.count}>
        {count} for {label}
      </Body>
      <ScrollView horizontal snapToInterval={panel} decelerationRate="fast" showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
        {current.map((place, i) => (
          <Pressable
            key={place.slug}
            accessibilityRole="link"
            onPress={() => router.push({ pathname: "/place/[slug]", params: { slug: place.slug } })}
            style={[styles.panel, { width: panel }, i > 0 && styles.rule]}
          >
            <ScrollView contentContainerStyle={styles.panelInside} showsVerticalScrollIndicator={false}>
              <View>
                <Title size={56}>{place.name}</Title>
                <Body style={styles.lead}>{place.line}</Body>
              </View>
              <View>
                <Title size={26}>{PHONE_LABEL[place.phone.level]}</Title>
                <Body>{place.phone.summary}</Body>
                <Body style={{ marginTop: 18 }}>{[place.neighbourhood, costLine(place), ACCESS_LABEL[place.access]].join("\n")}</Body>
                <Body bold style={styles.closer}>
                  Look closer
                </Body>
              </View>
            </ScrollView>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.more}>
        <TextButton onPress={() => go({ phone, set: String(set + 1) })}>
          {set < threes.length ? "None of these. Show three more" : "None of these"}
        </TextButton>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  count: { fontSize: 20, lineHeight: 28, paddingHorizontal: GUTTER, paddingBottom: 12 },
  lead: { fontSize: 19, lineHeight: 26, marginTop: 14 },
  panel: { flex: 1 },
  panelInside: { flexGrow: 1, justifyContent: "space-between", gap: 28, paddingHorizontal: GUTTER, paddingBottom: 18 },
  rule: { borderLeftWidth: 2, borderColor: INK },
  closer: { textDecorationLine: "underline", marginTop: 14 },
  more: { borderTopWidth: 2, borderColor: INK, paddingHorizontal: GUTTER, paddingTop: 8 },
  end: { flex: 1, justifyContent: "flex-end", gap: 18, paddingHorizontal: GUTTER, paddingBottom: 24 },
});
