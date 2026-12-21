import { useEffect, useState } from "react";
const key = "azerdash.manual-refresh";
const windowMs = 600000;
const limit = 5;
let memory: number[] = [];
function attempts(now: number) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(raw)) memory = raw;
  } catch {
    /* Private browsing may restrict storage. */
  }
  return memory
    .filter((t) => Number.isFinite(t) && t <= now && t > now - windowMs)
    .sort((a, b) => a - b);
}
export function useRefreshQuota(refresh: () => void) {
  const [now, tick] = useState(Date.now);
  const history = attempts(now);
  const remaining = Math.max(0, limit - history.length);
  const seconds = remaining
    ? 0
    : Math.ceil((history[0] + windowMs - now) / 1000);
  useEffect(() => {
    const update = () => tick(Date.now());
    const id = window.setInterval(update, seconds ? 1000 : 15000);
    window.addEventListener("storage", update);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(id);
      window.removeEventListener("storage", update);
      window.removeEventListener("focus", update);
    };
  }, [!!seconds]);
  const run = () => {
    const time = Date.now();
    const recent = attempts(time);
    tick(time);
    if (recent.length >= limit) return;
    memory = [...recent, time];
    try {
      localStorage.setItem(key, JSON.stringify(memory));
    } catch {
      /* In-memory quota remains active. */
    }
    refresh();
  };
  return {
    remaining,
    last: history.at(-1),
    wait:
      Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0"),
    request: () =>
      navigator.locks ? navigator.locks.request(key, run) : run(),
  };
}
