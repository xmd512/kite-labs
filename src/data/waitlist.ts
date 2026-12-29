import { neon } from "@neondatabase/serverless";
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

  const url = process.env.DATABASE_URL;
  if (!url) return { ok: false, message: "The list isn’t open yet. Try again in a few days." };

  try {
    const sql = neon(url, { fetchOptions: { signal: AbortSignal.timeout(8000) } });
    const { email, wish = null } = entry.data;
    await sql`insert into waitlist (email, wish) values (${email}, ${wish}) on conflict (email) do nothing`;
    return { ok: true, message: JOINED };
  } catch (error) {
    // Postgres puts the rejected row in its messages, so log the code and never the text.
    const { name, code } = error as { name?: string; code?: string };
    console.error("waitlist sign-up failed", { name, code });
    return { ok: false, message: "That didn’t save. Try again in a minute." };
  }
}
