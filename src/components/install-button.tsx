"use client";

import { useSyncExternalStore } from "react";
import { currentOffer, onOffer, showOffer } from "./install-prompt";

export function InstallButton() {
  const offer = useSyncExternalStore(onOffer, currentOffer, () => null);
  if (!offer) return null;
  return (
    <p>
      <button type="button" className="button button-ink w-full md:w-auto" onClick={() => void showOffer()}>
        Add Kite to this phone
      </button>
    </p>
  );
}
