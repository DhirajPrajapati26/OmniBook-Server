import Booking from "../models/Booking.js";
import {
  getIndiaDateKey,
  getIndiaTime,
  isWithinProviderSchedule,
} from "./providerAvailability.js";

const getIndiaDayBounds = (dateKey) => {
  const dayStart = new Date(`${dateKey}T00:00:00+05:30`);
  const nextDayStart = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  return { dayStart, nextDayStart };
};

export const checkProviderAvailability = async ({
  provider,
  appointmentDate,
  startTime,
  endTime,
  excludeBookingId,
}) => {
  if (!provider?._id || !appointmentDate || !startTime || !endTime) {
    return {
      available: false,
      reason: "Missing booking details",
    };
  }

  const appointmentDateObj = new Date(appointmentDate);
  const startDateObj = new Date(startTime);
  const endDateObj = new Date(endTime);

  if (
    Number.isNaN(appointmentDateObj.getTime()) ||
    Number.isNaN(startDateObj.getTime()) ||
    Number.isNaN(endDateObj.getTime()) ||
    startDateObj >= endDateObj
  ) {
    return {
      available: false,
      reason: "Invalid appointment date or time",
    };
  }

  const dateKey = getIndiaDateKey(startDateObj);
  const appointmentDateKey = getIndiaDateKey(appointmentDateObj);
  const endDateKey = getIndiaDateKey(endDateObj);

  if (appointmentDateKey !== dateKey) {
    return {
      available: false,
      reason: "Appointment date does not match the start time",
    };
  }

  // Appointments must start and end on the same India-time calendar date.
  if (endDateKey !== dateKey) {
    return {
      available: false,
      reason: "Appointments cannot cross midnight",
    };
  }

  const indiaStartTime = getIndiaTime(startDateObj);
  const indiaEndTime = getIndiaTime(endDateObj);

  const fitsSchedule = isWithinProviderSchedule({
    provider,
    date: dateKey,
    startTime: indiaStartTime,
    endTime: indiaEndTime,
  });

  if (!fitsSchedule) {
    return {
      available: false,
      reason: "Outside provider working hours or blocked period",
    };
  }

  const { dayStart, nextDayStart } = getIndiaDayBounds(dateKey);

  const query = {
    provider: provider._id,
    appointmentDate: {
      $gte: dayStart,
      $lt: nextDayStart,
    },
    status: {
      $in: ["Pending", "Confirmed"],
    },
    startTime: {
      $lt: endDateObj,
    },
    endTime: {
      $gt: startDateObj,
    },
  };

  if (excludeBookingId) {
    if (!/^[a-f\d]{24}$/i.test(String(excludeBookingId))) {
      return {
        available: false,
        reason: "Invalid booking ID",
      };
    }

    query._id = {
      $ne: excludeBookingId,
    };
  }

  const conflict = await Booking.findOne(query).select("_id");

  if (conflict) {
    return {
      available: false,
      reason: "Provider already has a booking at that time",
    };
  }

  return {
    available: true,
  };
};