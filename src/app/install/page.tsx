import type { Metadata } from "next";
import { InstallButton } from "@/components/install-button";
import { Page } from "@/components/page";

export const metadata: Metadata = {
  title: "Add to home screen",
  description: "Keep Kite on your iPhone or Android home screen. It works without a signal.",
};

export default function Install() {
  return (
    <Page title="Keep it in your pocket">
      <p>
        Kite works from your home screen like an app, even with no signal. It never sends notifications and has no
        badge, so it won’t call you back.
      </p>
      <InstallButton />
      <h2>iPhone</h2>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Open this page in Safari.</li>
        <li>Tap Share. If you don’t see it, tap the three dots first.</li>
        <li>Choose Add to Home Screen, then Add.</li>
      </ol>
      <h2>Android</h2>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Open this page in Chrome and tap the three dots.</li>
        <li>Choose Add to home screen, then Install.</li>
      </ol>
      <h2>What works without a signal</h2>
      <p>
        Every place, its phone rule, address and pocket card. Directions, booking and calendar files need a connection.
      </p>
    </Page>
  );
}
