import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getPlace, places } from "@/data/places";
import { SKY } from "@/light/skies";
import { ACCESS_LABEL, CATEGORY_LABEL, PHONE_LABEL, placeUrl, toJsonLd, unconfirmed } from "@/domain/describe";
import { longDate } from "@/domain/dates";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => places.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const place = getPlace((await params).slug);
  if (!place) return {};
  return {
    title: `${place.name}, ${place.neighbourhood}`,
    description: `${place.line} ${PHONE_LABEL[place.phone.level]}.`,
    alternates: { canonical: placeUrl(place), types: { "text/markdown": `${placeUrl(place)}.md` } },
  };
}

function Fact({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-current/30 py-4 md:grid md:grid-cols-[11rem_1fr]">
      <dt className="font-semibold">{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  return { themeColor: SKY[getPlace((await params).slug)?.moods[0] ?? "dusk"].field };
}

export default async function PlacePage({ params }: Props) {
  const place = getPlace((await params).slug);
  if (!place) notFound();
  const { phone } = place;
  const missing = unconfirmed(place);

  return (
    <div data-scene="place" data-mood={place.moods[0]} className="flex min-h-svh flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="shell pt-4 md:pt-10">
          <h1 className="title">{place.name}</h1>
          <p className="mt-5 max-w-xl text-xl leading-snug md:text-2xl">{place.line}</p>
          <section aria-labelledby="phones" className="mt-12 max-w-2xl md:mt-20">
            <h2 id="phones" className="text-4xl leading-none font-extrabold md:text-6xl">
              {PHONE_LABEL[phone.level]}
            </h2>
            <p className="mt-3 text-lg">{phone.summary}</p>
            {phone.quote && (
              <figure className="mt-5">
                <blockquote className="text-lg font-semibold">“{phone.quote}”</blockquote>
                <figcaption className="mt-1">
                  <a className="link" href={phone.sourceUrl}>
                    {phone.saidBy ?? `${place.name}’s website`}
                  </a>
                </figcaption>
              </figure>
            )}
            {phone.photos && <p className="mt-3">Photos: {phone.photos}</p>}
          </section>
        </div>
        <div className="dusk" />
        <div className="night flex-1">
          <div className="shell pb-10">
            <p className="max-w-2xl text-lg">{place.about}</p>
            <dl className="mt-8 max-w-4xl">
              <Fact name="Kind">{CATEGORY_LABEL[place.category]}</Fact>
              <Fact name="Good for">{place.suits}</Fact>
              <Fact name="Getting in">{ACCESS_LABEL[place.access]}</Fact>
              {place.prices.length > 0 && (
                <Fact name="Cost">
                  <ul>
                    {place.prices.map((price) => (
                      <li key={price.what}>
                        {price.what}: {price.cost}
                      </li>
                    ))}
                  </ul>
                </Fact>
              )}
              {place.hours && <Fact name="Hours">{place.hours}</Fact>}
              {place.age && <Fact name="Age">{place.age}</Fact>}
              {place.bring && <Fact name="Bring">{place.bring}</Fact>}
              <Fact name="Where">{place.address}</Fact>
              {missing.length > 0 && <Fact name="We couldn’t confirm">{missing.join(", ")}</Fact>}
              <Fact name="Checked">
                {longDate(place.checkedAt)}, using{" "}
                {place.sources.map((source, i) => (
                  <span key={source.url}>
                    {i > 0 && ", "}
                    <a className="underline" href={source.url}>
                      {source.label}
                    </a>
                  </span>
                ))}
              </Fact>
            </dl>
          </div>
        </div>
        {/* A child of <main>, so it sticks from the top of the page and not only once the dark begins. */}
          <div className="night sticky bottom-0 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="shell flex flex-wrap items-center gap-3">
              {place.status === "open" ? (
                <Link href={`/austin/${place.slug}/go`} className="button grow md:grow-0">
                  I’m going
                </Link>
              ) : (
                <p className="py-3 font-semibold">{place.status === "closed" ? "This place has closed." : "Not open yet."}</p>
              )}
              {place.bookingUrl && place.status !== "closed" && (
                <a href={place.bookingUrl} className="link px-3">
                  {place.access === "drop_in" ? "Book on their site" : "Join on their site"}
                </a>
              )}
            </div>
          </div>
      </main>
      <div className="night">
        <Footer />
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toJsonLd(place)).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}
