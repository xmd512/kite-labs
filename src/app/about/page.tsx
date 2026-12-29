import type { Metadata } from "next";
import { Page } from "@/components/page";
import { places } from "@/data/places";

export const metadata: Metadata = {
  title: "How we check",
  description: "Where Kite’s facts come from, how places are ordered, and who pays.",
};

export default function About() {
  const stated = places.filter((place) => place.phone.level !== "not_stated").length;
  return (
    <Page title="How we check">
      <p>
        Kite helps you find somewhere good to be with other people, then gets out of the way. The best visit here is a
        short one.
      </p>
      <h2>Phone rules</h2>
      <p>
        We read each place’s own website and copy its phone rule word for word, with a link and the date. When the place
        says nothing, we look for a named publication that does, and tell you who said it. Of {places.length} places,{" "}
        {stated} have a rule we could find. For the rest we say so. That doesn’t mean phones are welcome.
      </p>
      <h2>What we leave out</h2>
      <p>
        If we can’t confirm a price, an age limit or opening hours, the page says that instead of guessing. We don’t
        use star ratings, and we don’t show photos we have no right to.
      </p>
      <h2>The order</h2>
      <p>
        Places with the clearest phone rule come first, then alphabetical order. Each set of three mixes different kinds
        of place where it can. That is the whole formula.
      </p>
      <h2>Money</h2>
      <p>
        Nobody pays to be listed, and nobody can pay to move up. Kite makes no money today. We plan to sell a pass that
        gets members into several places.
      </p>
      <h2>Your privacy</h2>
      <p>There are no accounts, ads or trackers. If you join the pass list, we keep your email address for that only.</p>
    </Page>
  );
}
