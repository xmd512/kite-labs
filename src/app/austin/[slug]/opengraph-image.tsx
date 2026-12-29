import { shareImage, shareSize } from "@/components/share-image";
import { getPlace, places } from "@/data/places";
import { PHONE_LABEL } from "@/domain/describe";

export const alt = "The place’s name and its phone rule";
export const size = shareSize;
export const contentType = "image/png";
export const generateStaticParams = () => places.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const place = getPlace((await params).slug);
  if (!place) return new Response("No such place.", { status: 404 });
  return shareImage({ title: place.name, note: PHONE_LABEL[place.phone.level], mood: place.moods[0] });
}
