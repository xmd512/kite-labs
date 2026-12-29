import { shareImage, shareSize } from "@/components/share-image";

export const alt = "Kite: good places to put your phone away in Austin";
export const size = shareSize;
export const contentType = "image/png";

export default function Image() {
  return shareImage({ title: "Put your phone away.", note: "Good places in Austin" });
}
