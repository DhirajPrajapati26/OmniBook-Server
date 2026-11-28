import mongoose from "mongoose";

const { Schema } = mongoose;

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isValidDateKey = (date) => {
  if (typeof date !== "string" || !DATE_REGEX.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

const timeToMinutes = (time) => {
  if (typeof time !== "string" || !TIME_REGEX.test(time)) {
    return NaN;
  }

  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const isValidWorkingPeriod = ({ startTime, endTime }) => {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  return Number.isFinite(start) && Number.isFinite(end) && start < end;
};

const hasNoOverlappingPeriods = (periods = []) => {
  if (!Array.isArray(periods)) return false;

  const sorted = [...periods].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime),
  );

  for (let i = 1; i < sorted.length; i += 1) {
    if (
      timeToMinutes(sorted[i].startTime) < timeToMinutes(sorted[i - 1].endTime)
    ) {
      return false;
    }
  }

  return true;
};

const workingPeriodSchema = new Schema(
  {
    startTime: {
      type: String,
      required: true,
      match: [TIME_REGEX, "startTime must be in HH:mm format"],
    },
    endTime: {
      type: String,
      required: true,
      match: [TIME_REGEX, "endTime must be in HH:mm format"],
    },
  },
  { _id: false },
);

workingPeriodSchema.pre("validate", function () {
  if (this.startTime && this.endTime && !isValidWorkingPeriod(this)) {
    this.invalidate("endTime", "endTime must be later than startTime");
  }
});

const weeklyScheduleSchema = new Schema(
  {
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
      validate: {
        validator: Number.isInteger,
        message: "dayOfWeek must be an integer from 0 to 6",
      },
    },
    isWorkingDay: {
      type: Boolean,
      default: true,
    },
    workingPeriods: {
      type: [workingPeriodSchema],
      default: [],
    },
  },
  { _id: false },
);

const dateExceptionSchema = new Schema(
  {
    date: {
      type: String,
      required: true,
      validate: {
        validator: isValidDateKey,
        message: "date must be a valid YYYY-MM-DD calendar date",
      },
    },
    isClosed: {
      type: Boolean,
      default: false,
    },
    blockedPeriods: {
      type: [workingPeriodSchema],
      default: [],
    },
  },
  { _id: false },
);

const providerSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    weeklySchedule: {
      type: [weeklyScheduleSchema],
      default: [],
    },
    dateExceptions: {
      type: [dateExceptionSchema],
      default: [],
    },
  },
  { timestamps: true },
);

providerSchema.pre("validate", function () {
  const days = this.weeklySchedule.map((item) => item.dayOfWeek);

  if (new Set(days).size !== days.length) {
    this.invalidate(
      "weeklySchedule",
      "Each weekday can appear only once in weeklySchedule",
    );
  }

  for (const schedule of this.weeklySchedule) {
    if (schedule.isWorkingDay && schedule.workingPeriods.length > 0) {
      if (!hasNoOverlappingPeriods(schedule.workingPeriods)) {
        this.invalidate(
          "weeklySchedule",
          `Working periods overlap for day ${schedule.dayOfWeek}`,
        );
      }
    }
  }

  const dates = this.dateExceptions.map((item) => item.date);

  if (new Set(dates).size !== dates.length) {
    this.invalidate(
      "dateExceptions",
      "Each date can appear only once in dateExceptions",
    );
  }

  for (const exception of this.dateExceptions) {
    if (!hasNoOverlappingPeriods(exception.blockedPeriods)) {
      this.invalidate(
        "dateExceptions",
        `Blocked periods overlap on ${exception.date}`,
      );
    }
  }
});

const Provider = mongoose.model("Provider", providerSchema);

export default Provider;
