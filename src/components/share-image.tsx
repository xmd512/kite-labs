import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Mood } from "@/domain/place";
import { SKY } from "@/light/skies";

export const shareSize = { width: 1200, height: 630 };

export async function shareImage({ title, note, mood = "dusk" }: { title: string; note: string; mood?: Mood | "dusk" }) {
  const font = await readFile(join(process.cwd(), "assets/anybody-800.ttf"));
  const { field, core } = SKY[mood];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: 64, background: field, color: "#10152b", fontFamily: "Anybody", position: "relative",
        }}
      >
        <div style={{ position: "absolute", right: -60, top: 130, width: 560, height: 560, borderRadius: 280, background: core }} />
        <div style={{ fontSize: title.length > 16 ? 116 : 156, lineHeight: 0.92, letterSpacing: -4, maxWidth: 1000 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 44 }}>
          <span>{note}</span>
          <span>Kite</span>
        </div>
      </div>
    ),
    { ...shareSize, fonts: [{ name: "Anybody", data: font, weight: 800 }] },
  );
}
