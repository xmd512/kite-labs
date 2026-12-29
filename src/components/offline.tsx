"use client";

import { useEffect } from "react";
import { rememberInstall } from "./install-prompt";

/** Saves the whole guide to the phone once the first page has settled. */
export function Offline() {
  useEffect(() => {
    const forget = rememberInstall();
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return forget;

    const timer = setTimeout(async () => {
      try {
        await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
        const { active } = await navigator.serviceWorker.ready;
        active?.postMessage("save");
      } catch (error) {
        console.warn("Offline mode is unavailable", error);
      }
    }, 2500);
    return () => {
      clearTimeout(timer);
      forget();
    };
  }, []);

  return null;
}
