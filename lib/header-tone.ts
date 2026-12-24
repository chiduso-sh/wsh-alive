import { useSyncExternalStore } from "react";

// Lets a page override the header's route-based tone while it shows a state
// with a different first band (the /subscribe "Check your inbox" state is on
// paper, though the page itself opens on forest). The page clears it on unmount.
export type HeaderTone = "light" | "dark";

let tone: HeaderTone | null = null;
const listeners = new Set<() => void>();

export function setHeaderTone(next: HeaderTone | null) {
  tone = next;
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useHeaderTone() {
  return useSyncExternalStore(subscribe, () => tone, () => null);
}
