"use client";

import { useActionState } from "react";
import { join } from "@/app/pass/actions";

export function JoinForm() {
  const [result, action, pending] = useActionState(join, null);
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
