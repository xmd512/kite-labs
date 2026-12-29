import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Header } from "@/components/header";
import { places } from "@/data/places";
import { SKY } from "@/light/skies";
import { ACCESS_LABEL, costLine, MOOD_LABEL, PHONE_LABEL } from "@/domain/describe";
import { findPlaces, PHONE_FILTERS } from "@/domain/find";
import { MOODS } from "@/domain/place";
import { tonightPath } from "@/domain/paths";
import { inThrees } from "@/domain/threes";

const moodSchema = z.enum(MOODS);
const searchSchema = z.object({
  phone: z.enum(PHONE_FILTERS).catch("any"),
  set: z.coerce.number().int().min(1).catch(1),
});

type Props = { params: Promise<{ mood: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const mood = moodSchema.safeParse((await params).mood);
  return mood.success ? { title: `${MOOD_LABEL[mood.data]} in Austin tonight`, robots: { index: false } } : {};
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const mood = moodSchema.safeParse((await params).mood);
  return { themeColor: SKY[mood.data ?? "dusk"].field };
}

export default async function Tonight({ params, searchParams }: Props) {
  const parsed = moodSchema.safeParse((await params).mood);
  if (!parsed.success) notFound();
  const mood = parsed.data;
  const { phone, set } = searchSchema.parse(await searchParams);
  const threes = inThrees(findPlaces(places, { mood, phone }));
  const current = threes[set - 1];
  const label = MOOD_LABEL[mood].toLowerCase();

  if (!current) {
    return (
      <div data-scene="tonight" data-mood={mood} className="flex min-h-svh flex-col">
        <Header />
        <main className="shell flex flex-1 flex-col justify-end gap-6 pb-12">
          <h1 className="title">
            {!threes.length ? "Nothing that strict." : phone === "any" ? "That’s all of Austin." : "That’s all that strict."}
          </h1>
          <p className="max-w-md text-xl">
            {!threes.length
              ? `We don’t know a place for ${label} with that phone rule yet.`
              : phone === "any"
                ? "You’ve seen every place we’d send you. Go with one of those."
                : `You’ve seen every place we know for ${label} with that phone rule.`}
          </p>
          <p className="flex flex-wrap gap-3">
            {phone !== "any" && (
              <Link className="button button-ink" href={tonightPath(mood, "any")}>
                Show any phone rule
              </Link>
            )}
            {threes.length > 0 && (
              <Link className={phone === "any" ? "button button-ink" : "button"} href={tonightPath(mood, phone)}>
                {phone === "any" ? "See the first three again" : "See those again"}
              </Link>
            )}
          </p>
        </main>
      </div>
    );
  }

  return (
    <div data-scene="tonight" data-mood={mood} className="flex min-h-svh flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <h1 className="shell pb-4 text-xl font-semibold" style={{ fontFamily: "var(--font-sans)" }}>
          {current.length === 1 ? "One place" : `${current.length === 2 ? "Two" : "Three"} places`} for {label}
        </h1>
        <ul className="three flex-1" tabIndex={0} aria-label={`Places for ${label}`}>
          {current.map((place) => (
            <li key={place.slug} className="flex">
              <Link
                href={`/austin/${place.slug}`}
                className="group flex w-full flex-col justify-between gap-8 pt-1 pb-6 no-underline"
              >
                <div>
                  <h2 className="text-[clamp(3rem,14.5vw,4.75rem)] leading-[0.92] font-extrabold tracking-tight wrap-anywhere [font-stretch:84%] lg:text-[clamp(2.75rem,5.2vw,5.5rem)]">
                    {place.name}
                  </h2>
                  <p className="mt-4 max-w-sm text-lg leading-snug">{place.line}</p>
                </div>
                <div>
                  <p className="font-display text-2xl leading-none font-bold">{PHONE_LABEL[place.phone.level]}</p>
                  <p className="mt-1.5 max-w-sm">{place.phone.summary}</p>
                  <p className="mt-5">
                    {place.neighbourhood}
                    <br />
                    {costLine(place)}
                    <br />
                    {ACCESS_LABEL[place.access]}
                  </p>
                  <p className="mt-4 font-semibold underline group-hover:decoration-4">Look closer</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className="shell border-t-2 border-ink py-3">
          <Link className="link" href={tonightPath(mood, phone, set + 1)}>
            {set < threes.length ? "None of these. Show three more" : "None of these"}
          </Link>
        </p>
      </main>
    </div>
  );
}
