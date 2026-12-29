import type { Metadata } from "next";
import { JoinForm } from "@/components/join-form";
import { Page } from "@/components/page";

export const metadata: Metadata = {
  title: "Member pass",
  description: "One membership for several of Austin’s best in-person places. Join the list.",
};

export default function Pass() {
  return (
    <Page title="One pass, several doors">
      <p>
        We’re planning a single membership that gets you into several places on Kite: a sauna one week, a padel court the
        next. It doesn’t exist yet, and no place has signed up. Tell us where you’d use it and we’ll ask them first.
      </p>
      <JoinForm />
    </Page>
  );
}
