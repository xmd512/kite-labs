"use client";

import { useEffect, useRef } from "react";
import { startSun } from "./sun";

/** Lives in the root layout, so the same sun carries on from page to page. */
export function Sky() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    // Wait until the page has settled: the words come first.
    let stop: (() => void) | undefined;
    const timer = setTimeout(() => (stop = startSun(element)), 200);
    return () => {
      clearTimeout(timer);
      stop?.();
    };
  }, []);

  return (
    <div className="sky" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
