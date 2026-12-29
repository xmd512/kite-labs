/** Chrome on Android offers installation once, early. Keep the offer until someone asks for it. */
export type InstallOffer = Event & { prompt: () => Promise<unknown> };

let offer: InstallOffer | null = null;
const listeners = new Set<() => void>();

function set(next: InstallOffer | null) {
  offer = next;
  for (const listener of listeners) listener();
}

export function rememberInstall(): () => void {
  const hold = (event: Event) => {
    event.preventDefault(); // No pop-up. It waits on /install.
    set(event as InstallOffer);
  };
  const done = () => set(null);
  addEventListener("beforeinstallprompt", hold);
  addEventListener("appinstalled", done);
  return () => {
    removeEventListener("beforeinstallprompt", hold);
    removeEventListener("appinstalled", done);
  };
}

/** An offer can only be shown once, so it is let go as soon as it is used. */
export async function showOffer(): Promise<void> {
  const held = offer;
  set(null);
  await held?.prompt();
}

export const currentOffer = () => offer;
export function onOffer(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
