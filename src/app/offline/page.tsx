import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/page";

export const metadata: Metadata = { title: "No signal", robots: { index: false } };

export default function NoSignal() {
  return (
    <Page title="This needs a signal">
      <p>Every place and its pocket card are saved on this phone. Calendar files and the pass list need a connection.</p>
      <p>
        <Link href="/austin" className="button button-ink">See every place</Link>
      </p>
    </Page>
  );
}
