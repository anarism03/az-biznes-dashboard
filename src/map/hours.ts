export type Week = [number, number][][];
export type Now = { day: number; minute: number };

const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const time = (s: string) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s);
  if (!m || +m[1] > 24 || +m[2] > 59 || (+m[1] === 24 && +m[2] > 0)) return null;
  return +m[1] * 60 + +m[2];
};

function days(spec: string) {
  const out: number[] = [];
  for (const part of spec.split(",")) {
    const [a, b = a] = part.split("-").map((d) => DAYS.indexOf(d));
    if (a < 0 || b < 0) return null;
    for (let d = a; ; d = (d + 1) % 7) {
      out.push(d);
      if (d === b) break;
    }
  }
  return out;
}

export function parseHours(text: string): Week | null {
  const value = text.trim();
  if (value === "24/7") return Array.from({ length: 7 }, () => [[0, 1440]]);
  const week: Week = Array.from({ length: 7 }, () => []);
  const rules = value.split(";").map((r) => r.trim()).filter(Boolean);
  if (!rules.length) return null;
  for (const rule of rules) {
    const m = /^(?:([A-Za-z,-]+)\s+)?(.+)$/.exec(rule)!;
    const on = m[1] ? days(m[1]) : [0, 1, 2, 3, 4, 5, 6];
    if (!on) return null;
    if (/^(off|closed)$/.test(m[2])) {
      for (const d of on) week[d] = [];
      continue;
    }
    const ranges: [number, number][] = [];
    for (const r of m[2].split(",")) {
      const [a, b] = r.trim().split("-").map(time);
      if (a == null || b == null) return null;
      ranges.push([a, b > a ? b : b + 1440]);
    }
    for (const d of on) week[d] = ranges;
  }
  return week;
}

const BAKU = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Baku",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function bakuNow(date = new Date()): Now {
  const parts = Object.fromEntries(BAKU.formatToParts(date).map((p) => [p.type, p.value]));
  return { day: DAYS.indexOf(parts.weekday.slice(0, 2)), minute: +parts.hour * 60 + +parts.minute };
}

export function isOpen(text: string, now: Now): boolean | null {
  const week = parseHours(text);
  if (!week) return null;
  const prev = (now.day + 6) % 7;
  return (
    week[now.day].some(([a, b]) => a <= now.minute && now.minute < b) ||
    week[prev].some(([, b]) => b > 1440 && now.minute < b - 1440)
  );
}
