import { placeUrl } from "@kite/domain/describe";
import type { Place } from "@kite/domain/place";
import { createEventInCalendarAsync } from "expo-calendar";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Alert, StyleSheet, View } from "react-native";
import { Lights } from "@/lights";
import { directionsUrl, openLink } from "@/open";
import { getPlace } from "@/places";
import { useSky } from "@/sky";
import { Body, Button, INK, PALE, TextButton, Title } from "@/ui";

/** Opens the iPhone's own event sheet, filled in, starting at the next full hour. */
async function addToCalendar(place: Place) {
  const startDate = new Date();
  startDate.setHours(startDate.getHours() + 1, 0, 0, 0);
  const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
  const notes = [place.phone.summary, place.bring && `Bring: ${place.bring}`, placeUrl(place)].filter(Boolean).join("\n");
  try {
    await createEventInCalendarAsync({ title: place.name, location: place.address, notes, startDate, endDate });
  } catch {
    Alert.alert("Your calendar didn’t open", "Check that Kite may add events, in Settings.");
  }
}

export default function Go() {
  const place = getPlace(useLocalSearchParams<{ slug: string }>().slug);
  useSky("go", place?.moods[0]);
  const router = useRouter();
  if (!place || place.status !== "open") return <Redirect href="/all" />;
  const lines: [string, string | null][] = [
    ["Phone", place.phone.summary],
    ["Bring", place.bring],
    ["Hours", place.hours],
  ];

  return (
    <Lights>
      <View style={styles.card}>
        <Title size={50}>{place.name}</Title>
        <Body style={styles.address}>{place.address}</Body>
        <Button ink onPress={() => openLink(directionsUrl(place.name, place.address))}>
          Directions
        </Button>
        {lines.map(
          ([name, value]) =>
            value && (
              <View key={name} accessible style={{ marginTop: 16 }}>
                <Body bold>{name}</Body>
                <Body>{value}</Body>
              </View>
            ),
        )}
        <View style={styles.links}>
          <TextButton onPress={() => void addToCalendar(place)}>Add to calendar</TextButton>
          <TextButton onPress={() => router.back()}>{`Back to ${place.name}`}</TextButton>
        </View>
      </View>
    </Lights>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: PALE, borderRadius: 28, padding: 24 },
  address: { fontSize: 18, marginVertical: 14 },
  links: { marginTop: 18, paddingTop: 8, borderTopWidth: 2, borderColor: `${INK}33` },
});
