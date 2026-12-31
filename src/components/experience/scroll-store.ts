import type { ScrollSnapshot } from "@/lib/scroll-progress";

/**
 * Tiny external store for scroll state.
 *
 * Scenes read `scrollStore.get()` inside `useFrame` (no React re-renders on
 * scroll). Future DOM/CSS animations can subscribe via `useSyncExternalStore`
 * or read the `--hero-progress` custom property written by ScrollController.
 */
type Listener = () => void;

let snapshot: ScrollSnapshot = { y: 0, heroProgress: 0 };
const listeners = new Set<Listener>();

export const scrollStore = {
  get(): ScrollSnapshot {
    return snapshot;
  },
  set(next: ScrollSnapshot): void {
    if (next.y === snapshot.y && next.heroProgress === snapshot.heroProgress) return;
    snapshot = next;
    for (const listener of listeners) listener();
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
