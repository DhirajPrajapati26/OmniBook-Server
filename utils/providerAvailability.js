const TIME_ZONE = "Asia/Kolkata";

const timeToMinutes = (time) => {
  if (typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return NaN;
  }

  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const overlaps = (startA, endA, startB, endB) =>
  startA < endB && startB < endA;

const isValidDateKey = (dateKey) => {
  if (typeof dateKey !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return false;
  }

  const [year, month, day] = dateKey.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

const getDateKeyInIndia = (date) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(parsedDate);

  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const getDayOfWeek = (dateKey) => {
  if (!isValidDateKey(dateKey)) {
    return NaN;
  }

  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};

export const getIndiaDateKey = getDateKeyInIndia;

export const getIndiaTime = (date) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(parsedDate);

  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  return `${values.hour}:${values.minute}`;
};

export const isWithinProviderSchedule = ({
  provider,
  date,
  startTime,
  endTime,
}) => {
  if (!provider || !date || !startTime || !endTime) {
    return false;
  }

  const dateKey =
    typeof date === "string" ? date.slice(0, 10) : getDateKeyInIndia(date);

  if (!isValidDateKey(dateKey)) {
    return false;
  }

  const requestedStart = timeToMinutes(startTime);
  const requestedEnd = timeToMinutes(endTime);

  if (
    !Number.isFinite(requestedStart) ||
    !Number.isFinite(requestedEnd) ||
    requestedStart >= requestedEnd
  ) {
    return false;
  }

  const dayOfWeek = getDayOfWeek(dateKey);

  if (!Number.isFinite(dayOfWeek)) {
    return false;
  }

  const exception = provider.dateExceptions?.find(
    (item) => item.date === dateKey,
  );

  // A full-day exception overrides the normal weekly schedule.
  if (exception?.isClosed) {
    return false;
  }

  const schedule = provider.weeklySchedule?.find(
    (item) => item.dayOfWeek === dayOfWeek,
  );

  if (!schedule || !schedule.isWorkingDay) {
    return false;
  }

  const workingPeriods = schedule.workingPeriods ?? [];

  const fitsWorkingPeriod = workingPeriods.some((period) => {
    const periodStart = timeToMinutes(period.startTime);
    const periodEnd = timeToMinutes(period.endTime);

    return (
      Number.isFinite(periodStart) &&
      Number.isFinite(periodEnd) &&
      periodStart < periodEnd &&
      requestedStart >= periodStart &&
      requestedEnd <= periodEnd
    );
  });

  if (!fitsWorkingPeriod) {
    return false;
  }

  // Date-specific blocked periods, such as a holiday appointment block
  // or an additional break, override the regular working periods.
  const blockedPeriods = exception?.blockedPeriods ?? [];

  const overlapsBlockedPeriod = blockedPeriods.some((period) => {
    const blockedStart = timeToMinutes(period.startTime);
    const blockedEnd = timeToMinutes(period.endTime);

    return (
      Number.isFinite(blockedStart) &&
      Number.isFinite(blockedEnd) &&
      blockedStart < blockedEnd &&
      overlaps(
        requestedStart,
        requestedEnd,
        blockedStart,
        blockedEnd,
      )
    );
  });

  return !overlapsBlockedPeriod;
};