import { z } from "zod";

export type JoinResult = { ok: boolean; message: string };

const signUp = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  wish: z.string().trim().max(200).optional(),
});

const JOINED = "You’re on the list. We’ll write once, when there’s a pass to buy.";

export async function joinWaitlist(form: FormData): Promise<JoinResult> {
  // People never see this field; only bots fill it in.
  if (form.get("website")) return { ok: true, message: JOINED };

  const entry = signUp.safeParse({ email: form.get("email") ?? "", wish: form.get("wish") || undefined });
  if (!entry.success) return { ok: false, message: "Enter a full email address, like name@example.com." };

  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  if (!url || !key) return { ok: false, message: "The list isn’t open yet. Try again in a few days." };

  try {
    const res = await fetch(`${url}/rest/v1/waitlist?on_conflict=email`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify(entry.data),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Supabase answered ${res.status}`);
    return { ok: true, message: JOINED };
  } catch (error) {
    console.error("waitlist sign-up failed", error instanceof Error ? error.message : "unknown error");
    return { ok: false, message: "That didn’t save. Try again in a minute." };
  }
}
