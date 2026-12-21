import { useCallback, useEffect, useState } from "react";
import { legacyRoute, parseRoute, pathFor, type Route } from "./pages";

type Location = { route: Route; query: URLSearchParams };

function readLocation(): Location {
  return {
    route: parseRoute(location.pathname),
    query: new URLSearchParams(location.search),
  };
}

/** Rewrites old ?s=<label> links to the path-based URL before the first render. */
export function upgradeLegacyUrl() {
  const query = new URLSearchParams(location.search);
  const route = legacyRoute(query.get("s"));
  if (!query.has("s")) return;
  query.delete("s");
  const search = query.toString();
  history.replaceState(
    null,
    "",
    pathFor(route ?? { page: "home" }) + (search ? "?" + search : "") + location.hash,
  );
}

export type Navigate = (
  changes: Record<string, string>,
  options?: { route?: Route; top?: boolean },
) => void;

/**
 * Single owner of the address bar. Query changes are always built from the
 * live location, so components that update the URL themselves (the map) are
 * never overwritten by a stale copy.
 */
export function useNavigation(onNavigate: (top: boolean) => void) {
  const [state, set] = useState(readLocation);
  useEffect(() => {
    const pop = () => set(readLocation());
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  const navigate: Navigate = useCallback(
    (changes, { route, top = false } = {}) => {
      const current = readLocation();
      const target = route ?? current.route;
      const next = top ? new URLSearchParams() : current.query;
      // Keep the selected year when jumping to the map from a year view.
      if (top && target.page === "map" && current.query.has("il"))
        next.set("il", current.query.get("il")!);
      for (const [k, v] of Object.entries(changes))
        v ? next.set(k, v) : next.delete(k);
      const search = next.toString();
      history.pushState(null, "", pathFor(target) + (search ? "?" + search : ""));
      set({ route: target, query: next });
      onNavigate(top);
      if (top) window.scrollTo(0, 0);
    },
    [onNavigate],
  );
  return { ...state, navigate };
}
