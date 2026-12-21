import { useSyncExternalStore } from "react";

const event = "azerdash:filters";
export function replaceFilters(url: URL) {
  if (url.href === location.href) return;
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event(event));
}

function observe(listener: () => void) {
  window.addEventListener(event, listener);
  window.addEventListener("popstate", listener);
  return () => {
    window.removeEventListener(event, listener);
    window.removeEventListener("popstate", listener);
  };
}

// Update language links without remounting the interactive map for every filter.
export const useSuffix = () =>
  useSyncExternalStore(observe, () => location.search + location.hash);
