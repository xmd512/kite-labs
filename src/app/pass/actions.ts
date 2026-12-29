"use server";

import { joinWaitlist, type JoinResult } from "@/data/waitlist";

export type JoinState = JoinResult & { email: string; wish: string };

/** Sends back what was typed, because React clears a form once its action finishes. */
export async function join(_previous: JoinState | null, form: FormData): Promise<JoinState> {
  const typed = (name: string) => String(form.get(name) ?? "").slice(0, 254);
  return { ...(await joinWaitlist(form)), email: typed("email"), wish: typed("wish") };
}
