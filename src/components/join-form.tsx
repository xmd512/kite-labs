"use client";

import { useActionState, useSyncExternalStore } from "react";
import { join, type JoinState } from "@/app/pass/actions";

/** The form is saved for offline use, but sending it needs a signal. Without one, past the rate limit, or when the page is older than the site, say so and keep what was typed. */
async function send(previous: JoinState | null, form: FormData): Promise<JoinState> {
  try {
    return await join(previous, form);
  } catch (error) {
    console.warn("The sign-up did not reach Kite", error);
    const typed = (name: string) => String(form.get(name) ?? "");
    return { ok: false, message: "That didn’t send. Check your signal and try again. If it still won’t send, wait ten minutes and reload this page.", email: typed("email"), wish: typed("wish") };
  }
}

const never = () => () => {};

export function JoinForm() {
  // The server renders the action itself, so the form also works before, or without, JavaScript.
  const hydrated = useSyncExternalStore(never, () => true, () => false);
  const [result, action, pending] = useActionState(hydrated ? send : join, null);
  if (result?.ok) return <p role="status" className="text-2xl font-semibold">{result.message}</p>;
  return (
    <form action={action} className="max-w-md space-y-5">
      <div>
        <label htmlFor="email" className="font-semibold">Email</label>
        <input id="email" name="email" defaultValue={result?.email} type="email" autoComplete="email" required maxLength={254} aria-describedby="result" className="field mt-1" />
      </div>
      <div>
        <label htmlFor="wish" className="font-semibold">Which place would make you buy it? (optional)</label>
        <input id="wish" name="wish" defaultValue={result?.wish} maxLength={200} className="field mt-1" />
      </div>
      <div hidden>
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" disabled={pending} className="button button-ink w-full md:w-auto">
        {pending ? "Joining" : "Join the list"}
      </button>
      <p id="result" role="status" className="min-h-6 font-semibold">{result?.message}</p>
    </form>
  );
}
