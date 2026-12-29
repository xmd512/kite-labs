import Link from "next/link";
import { Page } from "@/components/page";

export default function NotFound() {
  return (
    <Page title="Nothing here">
      <p>This page doesn’t exist, or the place has closed.</p>
      <p><Link href="/" className="button button-ink">Find somewhere to go</Link></p>
    </Page>
  );
}
