// NEXORA — date helpers (locale aware, ISO yyyy-mm-dd storage)

export const pad = (n) => String(n).padStart(2, "0");

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayISO = () => toISO(new Date());

export function parseISO(s) {
  if (!s) return null;
  const [y, m, d] = s.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function addDays(d, n) {
  const c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  c.setDate(c.getDate() + n);
  return c;
}

export const addDaysISO = (iso, n) => toISO(addDays(parseISO(iso) || new Date(), n));

/** whole-day difference b - a (both ISO) */
export function dayDiff(a, b) {
  const da = parseISO(a);
  const db = parseISO(b);
  if (!da || !db) return 0;
  return Math.round((db - da) / 86400000);
}

/** Monday-based week start */
export function startOfWeek(d) {
  const c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = (c.getDay() + 6) % 7;
  return addDays(c, -dow);
}

export function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

const locale = (lang) => (lang === "ar" ? "ar-u-nu-latn" : "en-GB");

export function fmtFull(iso, lang) {
  const d = parseISO(iso);
  if (!d) return "";
  return new Intl.DateTimeFormat(locale(lang), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function fmtMedium(iso, lang) {
  const d = parseISO(iso);
  if (!d) return "";
  return new Intl.DateTimeFormat(locale(lang), { day: "numeric", month: "short" }).format(d);
}

export function fmtWeekday(d, lang) {
  return new Intl.DateTimeFormat(locale(lang), { weekday: "short" }).format(d);
}

export function fmtMonthLabel(year, month, lang) {
  return new Intl.DateTimeFormat(locale(lang), { month: "long", year: "numeric" }).format(
    new Date(year, month, 1)
  );
}

/** 6x7 matrix of Date objects covering the given month */
export function monthMatrix(year, month) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const start = addDays(first, -offset);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export const isOverdueISO = (iso) => !!iso && iso < todayISO();

export const isDueToday = (iso) => !!iso && iso === todayISO();

export function relativeDue(iso, lang) {
  const diff = dayDiff(todayISO(), iso);
  if (diff < 0) return { label: `${Math.abs(diff)}`, tone: "fault", key: "overdue" };
  if (diff === 0) return { label: "0", tone: "warn", key: "today" };
  if (diff === 1) return { label: "1", tone: "warn", key: "tomorrow" };
  return { label: String(diff), tone: "mute", key: "days" };
}

/** live clock string */
export function clockString(date, clock24) {
  const h = date.getHours();
  const m = pad(date.getMinutes());
  const s = pad(date.getSeconds());
  if (clock24) return `${pad(h)}:${m}:${s}`;
  const am = h < 12;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${pad(h12)}:${m}:${s} ${am ? "AM" : "PM"}`;
}
