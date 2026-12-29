import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { places } from "@/data/places";
import { ACCESS_LABEL, CATEGORY_LABEL, PHONE_LABEL } from "@/domain/describe";
import { PHONE_LEVELS } from "@/domain/place";

export const metadata: Metadata = {
  title: "Every place in Austin, by phone rule",
  description: "Bathhouses, saunas, padel clubs, coworking, bars and members’ clubs in Austin, sorted by what they say about phones.",
  alternates: { canonical: "/austin", types: { "text/markdown": "/llms.txt" } },
};

export default function Index() {
  const listed = places.filter((place) => place.status !== "closed");
  return (
    <div data-scene="page" className="flex min-h-svh flex-col">
      <Header />
      <main className="shell flex-1 pt-4 pb-10">
        <h1 className="title max-w-5xl">Every place, by phone rule</h1>
        {PHONE_LEVELS.map((level) => {
          const group = listed.filter((place) => place.phone.level === level);
          if (group.length === 0) return null;
          return (
            <section key={level} aria-labelledby={level} className="mt-12 lg:grid lg:grid-cols-[20rem_1fr] lg:gap-8">
              <h2 id={level} className="mb-2 text-3xl leading-none font-extrabold lg:sticky lg:top-6 lg:self-start">
                {PHONE_LABEL[level]}
              </h2>
              <ul>
                {group.map((place) => (
                  <li key={place.slug} className="border-t-2 border-ink">
                    <Link href={`/austin/${place.slug}`} className="group block py-4 no-underline md:grid md:grid-cols-[1fr_1fr] md:gap-6">
                      <span className="block font-display text-2xl leading-tight font-bold group-hover:underline">{place.name}</span>
                      <span className="block">
                        {CATEGORY_LABEL[place.category]} in {place.neighbourhood}.{" "}
                        {place.status === "opening" ? "Not open yet" : ACCESS_LABEL[place.access]}.
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </main>
      <Footer />
    </div>
  );
}
