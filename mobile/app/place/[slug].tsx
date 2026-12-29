import { longDate } from "@kite/domain/dates";
import { ACCESS_LABEL, CATEGORY_LABEL, PHONE_LABEL, unconfirmed } from "@kite/domain/describe";
import type { Place } from "@kite/domain/place";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { openLink } from "@/open";
import { getPlace } from "@/places";
import { useSky } from "@/sky";
import { Body, Button, GUTTER, Header, NIGHT, PALE, TextButton, Title } from "@/ui";

function facts(place: Place): [name: string, value: string][] {
  const missing = unconfirmed(place);
  const all: [string, string | null][] = [
    ["Kind", CATEGORY_LABEL[place.category]],
    ["Good for", place.suits],
    ["Getting in", ACCESS_LABEL[place.access]],
    ["Cost", place.prices.map(({ what, cost }) => `${what}: ${cost}`).join("\n")],
    ["Hours", place.hours],
    ["Age", place.age],
    ["Bring", place.bring],
    ["Where", place.address],
    ["We couldn’t confirm", missing.join(", ")],
    ["Checked", longDate(place.checkedAt)],
  ];
  return all.filter((fact): fact is [string, string] => Boolean(fact[1]));
}

export default function PlaceScreen() {
  const place = getPlace(useLocalSearchParams<{ slug: string }>().slug);
  const mood = place?.moods[0];
  useSky("place", mood);
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  if (!place || !mood) return <Redirect href="/all" />;
  const { phone } = place;
  const night = NIGHT[mood];

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: top }} bounces={false}>
        <Header home />
        <View style={styles.lit}>
          <Title size={68}>{place.name}</Title>
          <Body style={styles.lead}>{place.line}</Body>
          <Title size={40} style={{ marginTop: 44 }}>
            {PHONE_LABEL[phone.level]}
          </Title>
          <Body style={{ marginTop: 10 }}>{phone.summary}</Body>
          {phone.quote && (
            <Body bold style={{ marginTop: 16 }}>
              “{phone.quote}”
            </Body>
          )}
          {phone.sourceUrl && (
            <TextButton onPress={() => openLink(phone.sourceUrl!)}>{phone.saidBy ?? `${place.name}’s website`}</TextButton>
          )}
          {phone.photos && <Body>Photos: {phone.photos}</Body>}
        </View>
        <LinearGradient colors={[`${night}00`, night]} style={{ height: 130 }} />
        <View style={[styles.dark, { backgroundColor: night }]}>
          <Body style={[styles.pale, styles.about]}>{place.about}</Body>
          {facts(place).map(([name, value]) => (
            <View key={name} accessible style={styles.fact}>
              <Body bold style={styles.pale}>
                {name}
              </Body>
              <Body style={styles.pale}>{value}</Body>
            </View>
          ))}
          <Body bold style={[styles.pale, { marginTop: 16 }]}>
            Sources
          </Body>
          {place.sources.map((source) => (
            <TextButton key={source.url} color={PALE} onPress={() => openLink(source.url)}>
              {source.label}
            </TextButton>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.actions, { backgroundColor: night, paddingBottom: Math.max(bottom, 14) }]}>
        {place.status === "open" ? (
          <Button grow onPress={() => router.push({ pathname: "/go/[slug]", params: { slug: place.slug } })}>
            I’m going
          </Button>
        ) : (
          <Body bold style={styles.pale}>
            Not open yet.
          </Body>
        )}
        {place.bookingUrl && (
          <TextButton color={PALE} onPress={() => openLink(place.bookingUrl!)}>
            {place.access === "drop_in" ? "Book on their site" : "Join on their site"}
          </TextButton>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lit: { paddingHorizontal: GUTTER, paddingTop: 6 },
  lead: { fontSize: 20, lineHeight: 27, marginTop: 14 },
  dark: { flexGrow: 1, paddingHorizontal: GUTTER, paddingBottom: 24 },
  pale: { color: PALE },
  about: { fontSize: 18, lineHeight: 26, marginBottom: 20 },
  fact: { borderTopWidth: 1, borderColor: `${PALE}55`, paddingVertical: 14 },
  actions: { flexDirection: "row", alignItems: "center", gap: 18, paddingHorizontal: GUTTER, paddingTop: 12 },
});
