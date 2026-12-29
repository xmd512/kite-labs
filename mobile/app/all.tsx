import { ACCESS_LABEL, CATEGORY_LABEL, PHONE_LABEL } from "@kite/domain/describe";
import { PHONE_LEVELS } from "@kite/domain/place";
import { useRouter } from "expo-router";
import { Pressable, SectionList, StyleSheet } from "react-native";
import { places } from "@/places";
import { useSky } from "@/sky";
import { Body, GUTTER, Header, INK, Screen, TextButton, Title } from "@/ui";
import { openLink } from "@/open";

const sections = PHONE_LEVELS.map((level) => ({
  title: PHONE_LABEL[level],
  data: places.filter((place) => place.status !== "closed" && place.phone.level === level),
})).filter(({ data }) => data.length > 0);

export default function All() {
  useSky("page");
  const router = useRouter();
  return (
    <Screen>
      <Header />
      <SectionList
        sections={sections}
        keyExtractor={(place) => place.slug}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 32 }}
        ListHeaderComponent={<Title size={60}>Every place, by phone rule</Title>}
        renderSectionHeader={({ section }) => (
          <Title size={32} style={styles.level}>
            {section.title}
          </Title>
        )}
        renderItem={({ item: place }) => (
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push({ pathname: "/place/[slug]", params: { slug: place.slug } })}
            style={styles.row}
          >
            <Title size={25} accessibilityRole="none">
              {place.name}
            </Title>
            <Body>
              {CATEGORY_LABEL[place.category]} in {place.neighbourhood}.{" "}
              {place.status === "opening" ? "Not open yet" : ACCESS_LABEL[place.access]}.
            </Body>
          </Pressable>
        )}
        ListFooterComponent={
          <TextButton onPress={() => openLink("https://kite.xavier.engineering/about")}>How we check, and who pays</TextButton>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  level: { marginTop: 40, marginBottom: 10 },
  row: { borderTopWidth: 2, borderColor: INK, paddingVertical: 14, gap: 4 },
});
