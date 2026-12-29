import { Alert, Linking } from "react-native";

export async function openLink(url: string): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert("That didn’t open", "Check your signal and try again.");
  }
}

/** Apple Maps, which every iPhone has. */
export const directionsUrl = (name: string, address: string): string =>
  `https://maps.apple.com/?daddr=${encodeURIComponent(`${name}, ${address}`)}`;
