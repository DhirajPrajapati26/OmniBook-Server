// Date/time helpers for the AI booking assistant. Everything is in India time.
// These functions are pure (no database access), so they are easy to test.

export const TIME_ZONE = "Asia/Kolkata";

const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

const WEEKDAYS = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

const pad = (n, size = 2) => String(n).padStart(size, "0");

export const isValidDateKey = (key) => {
  if (typeof key !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const [y, m, d] = key.split("-").map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return (
    parsed.getUTCFullYear() === y &&
    parsed.getUTCMonth() === m - 1 &&
    parsed.getUTCDate() === d
  );
};

const makeDateKey = (y, m, d) => {
  const key = `${pad(y, 4)}-${pad(m)}-${pad(d)}`;
  return isValidDateKey(key) ? key : null;
};

// "YYYY-MM-DD" for the given instant, as seen in India.
export const getIndiaDateKey = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

export const addDaysToKey = (key, days) => {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate(),
  )}`;
};

export const getWeekday = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
};

// Real Date for a calendar date + "HH:mm" in India time. Null if invalid.
export const toIndiaDate = (dateKey, time = "00:00") => {
  if (!isValidDateKey(dateKey) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return null;
  }
  const date = new Date(`${dateKey}T${time}:00+05:30`);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const timeToMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export const minutesToTime = (minutes) =>
  `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

export const formatDateTime = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date));

export const formatTimeOnly = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(date))
    .toUpperCase();

export const formatDateLabel = (dateKey) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(toIndiaDate(dateKey, "12:00"));

const lastMatch = (text, regex) => {
  const all = [...text.matchAll(regex)];
  return all.length ? all[all.length - 1] : null;
};

const MONTH_PATTERN =
  "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";

/**
 * Finds a date and/or a time in free text.
 *
 * Returns { dateFound, dateKey, dateInvalid, timeFound, time }
 *  - dateKey is "YYYY-MM-DD" (India calendar date) or null
 *  - time is "HH:mm" (24h) or null
 *  - dateInvalid is true when the user wrote a date that does not exist
 *    (for example 31 February)
 * If several dates or times are written, the LAST one wins, so a correction
 * like "tomorrow, no wait, Friday" uses Friday.
 */
export const parseDateTime = (input, now = new Date()) => {
  const text = String(input || "").toLowerCase();
  const todayKey = getIndiaDateKey(now);
  const [todayY] = todayKey.split("-").map(Number);

  const candidates = [];

  const relative = lastMatch(text, /\b(day after tomorrow|tomorrow|today)\b/g);
  if (relative) candidates.push({ index: relative.index, kind: "relative", m: relative });

  const iso = lastMatch(text, /\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/g);
  if (iso) candidates.push({ index: iso.index, kind: "iso", m: iso });

  const slash = lastMatch(text, /\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/g);
  if (slash) candidates.push({ index: slash.index, kind: "slash", m: slash });

  const dayFirst = lastMatch(
    text,
    new RegExp(
      `\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${MONTH_PATTERN})\\b(?:,?\\s+(20\\d{2}))?`,
      "g",
    ),
  );
  if (dayFirst) candidates.push({ index: dayFirst.index, kind: "dayFirst", m: dayFirst });

  if (!dayFirst) {
    const monthFirst = lastMatch(
      text,
      new RegExp(
        `\\b(${MONTH_PATTERN})\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(20\\d{2}))?`,
        "g",
      ),
    );
    if (monthFirst) {
      candidates.push({ index: monthFirst.index, kind: "monthFirst", m: monthFirst });
    }
  }

  const weekday = lastMatch(
    text,
    /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/g,
  );
  if (weekday) candidates.push({ index: weekday.index, kind: "weekday", m: weekday });

  candidates.sort((a, b) => a.index - b.index);
  const chosen = candidates.at(-1);

  let dateKey = null;
  let dateFound = false;
  let dateInvalid = false;

  if (chosen) {
    const { kind, m } = chosen;
    dateFound = true;

    if (kind === "relative") {
      dateKey =
        m[1] === "today"
          ? todayKey
          : addDaysToKey(todayKey, m[1] === "tomorrow" ? 1 : 2);
    } else if (kind === "iso") {
      dateKey = makeDateKey(Number(m[1]), Number(m[2]), Number(m[3]));
    } else if (kind === "slash") {
      // Day first, as is usual in India: 20/10/2026 = 20 October 2026.
      dateKey = makeDateKey(Number(m[3]), Number(m[2]), Number(m[1]));
    } else if (kind === "dayFirst" || kind === "monthFirst") {
      const monthText = kind === "dayFirst" ? m[2] : m[1];
      const day = Number(kind === "dayFirst" ? m[1] : m[2]);
      const month = MONTHS.indexOf(monthText.slice(0, 3)) + 1;
      const explicitYear = m[3] ? Number(m[3]) : null;

      dateKey = makeDateKey(explicitYear ?? todayY, month, day);

      // No year given and that day has already passed: assume next year.
      if (dateKey && !explicitYear && dateKey < todayKey) {
        dateKey = makeDateKey(todayY + 1, month, day);
      }
    } else if (kind === "weekday") {
      const current = getWeekday(todayKey);
      let ahead = (WEEKDAYS[m[1]] - current + 7) % 7;
      if (ahead === 0) ahead = 7; // "Monday" on a Monday means next Monday
      dateKey = addDaysToKey(todayKey, ahead);
    }

    if (!dateKey) {
      dateFound = false;
      dateInvalid = true;
    }
  }

  // ---- time ----
  let time = null;

  const timeRegex =
    /\b(1[0-2]|0?[1-9])(?:[:.]([0-5]\d))?\s*([ap])\.?m\.?(?![a-z])|\b([01]?\d|2[0-3]):([0-5]\d)\b|\b(noon)\b/gi;
  const t = lastMatch(text, timeRegex);

  if (t) {
    if (t[3]) {
      let hour = Number(t[1]);
      const minute = Number(t[2] || 0);
      const pm = t[3].toLowerCase() === "p";
      if (pm && hour !== 12) hour += 12;
      if (!pm && hour === 12) hour = 0;
      time = `${pad(hour)}:${pad(minute)}`;
    } else if (t[4] !== undefined) {
      time = `${pad(Number(t[4]))}:${t[5]}`;
    } else {
      time = "12:00";
    }
  }

  return { dateFound, dateKey, dateInvalid, timeFound: Boolean(time), time };
};