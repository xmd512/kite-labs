"use client";

import { useSyncExternalStore } from "react";
import { currentOffer, onOffer } from "./install-prompt";

export function InstallButton() {
  const offer = useSyncExternalStore(onOffer, currentOffer, () => null);
  if (!offer) return null;
  return (
    <p>
      <button type="button" className="button button-ink w-full md:w-auto" onClick={() => void offer.prompt()}>
        Add Kite to this phone
      </button>
    </p>
  );
}
