import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lights } from "@/components/lights";
import { getPlace, places } from "@/data/places";
import { SKY } from "@/light/skies";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => places.filter((p) => p.status === "open").map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const place = getPlace((await params).slug);
  return { title: place ? `Going to ${place.name}` : undefined, robots: { index: false } };
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  return { themeColor: SKY[getPlace((await params).slug)?.moods[0] ?? "dusk"].field };
}

export default async function Go({ params }: Props) {
  const place = getPlace((await params).slug);
  if (!place) notFound();
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${place.name}, ${place.address}`)}`;

  return (
    <div data-scene="go" data-mood={place.moods[0]} className="grid min-h-svh place-content-center px-4 py-8">
      <main className="w-[min(100vw-2rem,27rem)]">
        <Lights>
          <div className="card p-6 md:p-8">
            <h1 className="text-5xl leading-[0.92] font-extrabold tracking-tight wrap-anywhere [font-stretch:84%]">{place.name}</h1>
            <p className="mt-4 text-lg">{place.address}</p>
            <p className="mt-4">
              <a className="button button-ink w-full" href={directions}>
                Directions
              </a>
            </p>
            <dl className="mt-6 space-y-4">
              <div>
                <dt className="font-semibold">Phone</dt>
                <dd>{place.phone.summary}</dd>
              </div>
              {place.bring && (
                <div>
                  <dt className="font-semibold">Bring</dt>
                  <dd>{place.bring}</dd>
                </div>
              )}
              {place.hours && (
                <div>
                  <dt className="font-semibold">Hours</dt>
                  <dd>{place.hours}</dd>
                </div>
              )}
            </dl>
            <form action={`/austin/${place.slug}/go/ics`} className="mt-6 border-t-2 border-ink/20 pt-5">
              <label htmlFor="when" className="font-semibold">
                Going later?
              </label>
              <input id="when" name="when" type="datetime-local" required className="field mt-2" />
              <button type="submit" className="link">
                Add to calendar
              </button>
            </form>
            <Link href={`/austin/${place.slug}`} className="link">
              Back to {place.name}
            </Link>
          </div>
        </Lights>
      </main>
    </div>
  );
}
