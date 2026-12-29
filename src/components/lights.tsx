"use client";

import { useEffect, useRef, useState } from "react";

const WAIT_MS = 3_000;
/** A phone's own date picker tells the page nothing until it closes, so a field in use gets longer. */
const FIELD_WAIT_MS = 60_000;
const FADE_MS = 20_000;
const TOUCHES = ["pointerdown", "keydown", "input", "focusin", "focusout", "scroll"] as const;

type State = "lit" | "fading" | "dark";

function onTouch(handler: () => void): () => void {
  for (const type of TOUCHES) document.addEventListener(type, handler, { passive: true });
  return () => {
    for (const type of TOUCHES) document.removeEventListener(type, handler);
  };
}

/**
 * Puts the light out around the card. Using the card starts the wait over,
 * "Keep it lit" stops it for good, and one tap in the dark brings it back.
 */
export function Lights({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>("lit");
  const [keep, setKeep] = useState(false);
  const wake = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Someone who asked for less motion gets the button, never the automatic fade.
    if (state !== "lit" || keep || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const wait = () => {
      clearTimeout(timer);
      const inField = document.activeElement?.matches("input");
      timer = setTimeout(() => setState("fading"), inField ? FIELD_WAIT_MS : WAIT_MS);
    };
    wait();
    const release = onTouch(wait);
    return () => {
      clearTimeout(timer);
      release();
    };
  }, [state, keep]);

  useEffect(() => {
    if (state !== "fading") return;
    shade.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: "ease-in", fill: "forwards" });
    const timer = setTimeout(() => setState("dark"), FADE_MS);
    const release = onTouch(() => setState("lit"));
    return () => {
      clearTimeout(timer);
      release();
    };
  }, [state]);

  useEffect(() => {
    if (state === "dark") wake.current?.focus();
  }, [state]);

  // Also ends a fade under way: a screen reader or voice control can click without any pointer or key event.
  const keepLit = () => {
    setKeep(true);
    setState("lit");
  };

  const comeBack = () => {
    keepLit();
    requestAnimationFrame(() => card.current?.focus());
  };

  return (
    <>
      <div ref={card} inert={state === "dark"} tabIndex={-1} className="outline-none">
        {children}
        {/* "Keep it lit" sits above the shade, so it stays readable until the dark. */}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {!keep && (
            <button type="button" className={`button ${state === "dark" ? "" : "relative z-50"}`} onClick={keepLit}>
              Keep it lit
            </button>
          )}
          <button type="button" className="button" onClick={() => setState("dark")}>
            Turn it out
          </button>
        </div>
      </div>
      {state === "fading" && <div ref={shade} className="lights-out pointer-events-none opacity-0" aria-hidden="true" />}
      {state === "dark" && (
        <button ref={wake} type="button" className="lights-out grid w-full cursor-pointer place-content-center text-center" onClick={comeBack}>
          <span className="font-display text-4xl font-bold">Have a good night.</span>
          <span className="mt-3">Tap for the card</span>
        </button>
      )}
    </>
  );
}
