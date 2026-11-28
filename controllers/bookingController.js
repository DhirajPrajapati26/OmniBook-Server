// import mongoose from "mongoose";
// import Provider from "../models/Provider.js";
// import ProviderService from "../models/ProviderService.js";
// import { checkProviderAvailability } from "../utils/checkProviderAvailability.js";
// import Booking from "../models/Booking.js";
// import Service from "../models/Service.js";

// export const createBooking = async (req, res, next) => {
//   try {
//     const { serviceId, providerId, appointmentDate, startTime, notes } =
//       req.body;

//     if (!serviceId || !providerId || !appointmentDate || !startTime) {
//       return res.status(400).json({
//         message:
//           "serviceId, providerId, appointmentDate, and startTime are required",
//       });
//     }

//     if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
//       return res.status(400).json({
//         message: "appointmentDate must be in YYYY-MM-DD format",
//       });
//     }

//     if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
//       return res.status(400).json({
//         message: "startTime must be in HH:mm format",
//       });
//     }

//     const [year, month, day] = appointmentDate.split("-").map(Number);
//     const appointmentDay = new Date(year, month - 1, day);

//     // Reject invalid calendar dates, such as February 30.
//     if (
//       appointmentDay.getFullYear() !== year ||
//       appointmentDay.getMonth() !== month - 1 ||
//       appointmentDay.getDate() !== day
//     ) {
//       return res.status(400).json({
//         message: "Invalid appointmentDate",
//       });
//     }

//     const service = await Service.findOne({
//       _id: serviceId,
//       isActive: true,
//     });

//     if (!service) {
//       return res.status(404).json({ message: "Active service not found" });
//     }

//     const provider = await Provider.findOne({
//       _id: providerId,
//       isActive: true,
//     });

//     if (!provider) {
//       return res.status(404).json({ message: "Active provider not found" });
//     }

//     const assignment = await ProviderService.findOne({
//       provider: providerId,
//       service: serviceId,
//       isActive: true,
//     });

//     if (!assignment) {
//       return res.status(400).json({
//         message: "This provider does not offer the selected service",
//       });
//     }

//     const startMinutes =
//       Number(startTime.slice(0, 2)) * 60 + Number(startTime.slice(3, 5));

//     const endMinutes = startMinutes + service.duration;

//     if (endMinutes > 24 * 60) {
//       return res.status(400).json({
//         message: "Appointment cannot extend past midnight",
//       });
//     }

//     const toTime = (minutes) =>
//       `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
//         minutes % 60
//       ).padStart(2, "0")}`;

//     const endTime = toTime(endMinutes);

//     const availability = await checkProviderAvailability({
//       provider,
//       appointmentDate,
//       startTime,
//       endTime,
//     });

//     if (!availability.available) {
//       return res.status(409).json({
//         message: availability.reason,
//       });
//     }

//     const booking = await Booking.create({
//       user: req.user.id,
//       service: serviceId,
//       provider: providerId,
//       appointmentDate: appointmentDay,
//       startTime,
//       endTime,
//       notes,
//       totalAmount: service.price,
//       status: "Pending",
//     });

//     return res.status(201).json({
//       message: "Booking created successfully",
//       booking,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// export const getMyBookings = async (req, res) => {
//   try {
//     const bookings = await Booking.find({
//       user: req.user._id,
//     })
//       .populate("service", "name description duration price")
//       .sort({ startTime: -1 });

//     return res.status(200).json({
//       success: true,
//       count: bookings.length,
//       bookings,
//     });
//   } catch (error) {
//     console.error("Get bookings error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch appointments.",
//     });
//   }
// };

// export const cancelBooking = async (req, res) => {
//   try {
//     const { id } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid booking ID.",
//       });
//     }

//     const booking = await Booking.findOne({
//       _id: id,
//       user: req.user._id,
//     });

//     if (!booking) {
//       return res.status(404).json({
//         success: false,
//         message: "Appointment not found.",
//       });
//     }

//     if (booking.status === "Cancelled") {
//       return res.status(400).json({
//         success: false,
//         message: "Appointment is already cancelled.",
//       });
//     }

//     if (booking.status === "Completed") {
//       return res.status(400).json({
//         success: false,
//         message: "Completed appointments cannot be cancelled.",
//       });
//     }

//     booking.status = "Cancelled";
//     await booking.save();

//     return res.status(200).json({
//       success: true,
//       message: "Appointment cancelled successfully.",
//       booking,
//     });
//   } catch (error) {
//     console.error("Cancel booking error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to cancel appointment.",
//     });
//   }
// };

// export const checkAvailability = async (req, res, next) => {
//   try {
//     const { serviceId, providerId, date, startTime } = req.query;

//     if (!serviceId || !providerId || !date || !startTime) {
//       return res.status(400).json({
//         message: "serviceId, providerId, date, and startTime are required",
//       });
//     }

//     if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
//       return res.status(400).json({
//         message: "date must be in YYYY-MM-DD format",
//       });
//     }

//     if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
//       return res.status(400).json({
//         message: "startTime must be in HH:mm format",
//       });
//     }

//     const service = await Service.findOne({
//       _id: serviceId,
//       isActive: true,
//     });

//     if (!service) {
//       return res.status(404).json({ message: "Active service not found" });
//     }

//     const provider = await Provider.findOne({
//       _id: providerId,
//       isActive: true,
//     });

//     if (!provider) {
//       return res.status(404).json({ message: "Active provider not found" });
//     }

//     const assignment = await ProviderService.findOne({
//       provider: providerId,
//       service: serviceId,
//       isActive: true,
//     });

//     if (!assignment) {
//       return res.status(400).json({
//         message: "This provider does not offer the selected service",
//       });
//     }

//     const [year, month, day] = date.split("-").map(Number);
//     const appointmentDate = new Date(year, month - 1, day);

//     if (
//       appointmentDate.getFullYear() !== year ||
//       appointmentDate.getMonth() !== month - 1 ||
//       appointmentDate.getDate() !== day
//     ) {
//       return res.status(400).json({ message: "Invalid date" });
//     }

//     const startMinutes =
//       Number(startTime.slice(0, 2)) * 60 + Number(startTime.slice(3, 5));
//     const endMinutes = startMinutes + service.duration;

//     if (endMinutes > 24 * 60) {
//       return res.status(400).json({
//         message: "Appointment cannot extend past midnight",
//       });
//     }

//     const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(
//       endMinutes % 60
//     ).padStart(2, "0")}`;

//     const availability = await checkProviderAvailability({
//       provider,
//       appointmentDate,
//       startTime,
//       endTime,
//     });

//     return res.status(200).json({
//       available: availability.available,
//       reason: availability.reason ?? null,
//       providerId,
//       date,
//       startTime,
//       endTime,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// export const getAllBookings = async (req, res) => {
//   try {
//     const bookings = await Booking.find()
//       .populate("user", "name email")
//       .populate("service", "name duration price")
//       .sort({ startTime: 1 });

//     return res.status(200).json({
//       success: true,
//       count: bookings.length,
//       bookings,
//     });
//   } catch (error) {
//     console.error("Get all bookings error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch appointments.",
//     });
//   }
// };

// export const getAvailableSlots = async (req, res, next) => {
//   try {
//     const { serviceId, date } = req.query;

//     if (!serviceId || !date) {
//       return res.status(400).json({
//         message: "serviceId and date are required",
//       });
//     }

//     if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
//       return res.status(400).json({
//         message: "date must be in YYYY-MM-DD format",
//       });
//     }

//     const service = await Service.findOne({
//       _id: serviceId,
//       isActive: true,
//     });

//     if (!service) {
//       return res.status(404).json({
//         message: "Active service not found",
//       });
//     }

//     const assignments = await ProviderService.find({
//       service: serviceId,
//       isActive: true,
//     }).select("provider");

//     const providerIds = assignments.map((item) => item.provider);

//     const providers = await Provider.find({
//       _id: { $in: providerIds },
//       isActive: true,
//     });

//     const [year, month, day] = date.split("-").map(Number);
//     const appointmentDate = new Date(year, month - 1, day);

//     const slots = [];

//     for (const provider of providers) {
//       const periods =
//         provider.weeklySchedule.find(
//           (item) =>
//             item.dayOfWeek ===
//             new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
//         )?.workingPeriods ?? [];

//       for (const period of periods) {
//         const periodStart =
//           Number(period.startTime.slice(0, 2)) * 60 +
//           Number(period.startTime.slice(3, 5));

//         const periodEnd =
//           Number(period.endTime.slice(0, 2)) * 60 +
//           Number(period.endTime.slice(3, 5));

//         for (
//           let start = periodStart;
//           start + service.duration <= periodEnd;
//           start += 15
//         ) {
//           const toTime = (minutes) =>
//             `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
//               minutes % 60,
//             ).padStart(2, "0")}`;

//           const startTime = toTime(start);
//           const endTime = toTime(start + service.duration);

//           const availability = await checkProviderAvailability({
//             provider,
//             appointmentDate,
//             startTime,
//             endTime,
//           });

//           if (availability.available) {
//             slots.push({
//               providerId: provider._id,
//               providerName: provider.name,
//               startTime,
//               endTime,
//             });
//           }
//         }
//       }
//     }

//     return res.status(200).json({
//       date,
//       serviceId,
//       slots,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

import mongoose from "mongoose";
import Provider from "../models/Provider.js";
import ProviderService from "../models/ProviderService.js";
import { checkProviderAvailability } from "../utils/checkProviderAvailability.js";
import Booking from "../models/Booking.js";
import Service from "../models/Service.js";

const TIME_ZONE = "Asia/Kolkata";

const isValidDateString = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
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

const isValidTimeString = (time) =>
  typeof time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

// Creates a Date from a calendar date and clock time in India Standard Time.
const toIndiaDate = (date, time = "00:00") => {
  if (!isValidDateString(date) || !isValidTimeString(time)) {
    return null;
  }

  const parsed = new Date(`${date}T${time}:00+05:30`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const getIndiaDateString = (date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

const getWeekdayFromDateString = (date) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};

const timeToMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const minutesToTime = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
    minutes % 60,
  ).padStart(2, "0")}`;

const getEndTime = (startTime, duration) => {
  const endMinutes = timeToMinutes(startTime) + duration;

  if (endMinutes > 24 * 60) {
    return null;
  }

  return minutesToTime(endMinutes);
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getAuthenticatedUserId = (req) => req.user?._id || req.user?.id;

const getActiveServiceAndProvider = async (serviceId, providerId) => {
  const service = await Service.findOne({
    _id: serviceId,
    isActive: true,
  });

  if (!service) {
    return {
      error: {
        status: 404,
        message: "Active service not found",
      },
    };
  }

  const provider = await Provider.findOne({
    _id: providerId,
    isActive: true,
  });

  if (!provider) {
    return {
      error: {
        status: 404,
        message: "Active provider not found",
      },
    };
  }

  const assignment = await ProviderService.findOne({
    provider: providerId,
    service: serviceId,
    isActive: true,
  });

  if (!assignment) {
    return {
      error: {
        status: 400,
        message: "This provider does not offer the selected service",
      },
    };
  }

  return { service, provider };
};

export const createBooking = async (req, res, next) => {
  try {
    const { serviceId, providerId, appointmentDate, startTime, notes } =
      req.body;

    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        message: "Authentication is required",
      });
    }

    if (!serviceId || !providerId || !appointmentDate || !startTime) {
      return res.status(400).json({
        message:
          "serviceId, providerId, appointmentDate, and startTime are required",
      });
    }

    if (!isValidObjectId(serviceId) || !isValidObjectId(providerId)) {
      return res.status(400).json({
        message: "Invalid serviceId or providerId",
      });
    }

    if (!isValidDateString(appointmentDate)) {
      return res.status(400).json({
        message: "appointmentDate must be a valid YYYY-MM-DD date",
      });
    }

    if (!isValidTimeString(startTime)) {
      return res.status(400).json({
        message: "startTime must be in HH:mm format",
      });
    }

    const startDateTime = toIndiaDate(appointmentDate, startTime);
    const appointmentDateTime = toIndiaDate(appointmentDate);

    if (!startDateTime || !appointmentDateTime) {
      return res.status(400).json({
        message: "Invalid appointment date or time",
      });
    }

    if (startDateTime <= new Date()) {
      return res.status(400).json({
        message: "Appointment must be scheduled in the future",
      });
    }

    const { service, provider, error } = await getActiveServiceAndProvider(
      serviceId,
      providerId,
    );

    if (error) {
      return res.status(error.status).json({ message: error.message });
    }

    if (!Number.isFinite(service.duration) || service.duration <= 0) {
      return res.status(400).json({
        message: "The selected service has an invalid duration",
      });
    }

    const endTime = getEndTime(startTime, service.duration);

    if (!endTime) {
      return res.status(400).json({
        message: "Appointment cannot extend past midnight",
      });
    }

    const endDateTime = toIndiaDate(appointmentDate, endTime);

    if (!endDateTime) {
      return res.status(400).json({
        message: "Invalid appointment end time",
      });
    }

    const availability = await checkProviderAvailability({
      provider,
      appointmentDate: appointmentDateTime,
      startTime: startDateTime,
      endTime: endDateTime,
    });

    if (!availability.available) {
      return res.status(409).json({
        message: availability.reason,
      });
    }

    const booking = await Booking.create({
      user: userId,
      service: serviceId,
      provider: providerId,
      appointmentDate: appointmentDateTime,
      startTime: startDateTime,
      endTime: endDateTime,
      notes,
      totalAmount: service.price,
      status: "Pending",
    });

    return res.status(201).json({
      message: "Booking created successfully",
      booking,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication is required",
      });
    }

    const bookings = await Booking.find({
      user: userId,
    })
      .populate("service", "name description duration price")
      .populate("provider", "name")
      .sort({ startTime: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch appointments.",
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication is required",
      });
    }

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    const booking = await Booking.findOne({
      _id: id,
      user: userId,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (!["Pending", "Confirmed"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: "Only pending or confirmed appointments can be cancelled.",
      });
    }

    if (!booking.startTime || booking.startTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Past appointments cannot be cancelled.",
      });
    }

    booking.status = "Cancelled";
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      booking,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel appointment.",
    });
  }
};

export const checkAvailability = async (req, res, next) => {
  try {
    const { serviceId, providerId, date, startTime } = req.query;

    if (!serviceId || !providerId || !date || !startTime) {
      return res.status(400).json({
        message: "serviceId, providerId, date, and startTime are required",
      });
    }

    if (!isValidObjectId(serviceId) || !isValidObjectId(providerId)) {
      return res.status(400).json({
        message: "Invalid serviceId or providerId",
      });
    }

    if (!isValidDateString(date)) {
      return res.status(400).json({
        message: "date must be a valid YYYY-MM-DD date",
      });
    }

    if (!isValidTimeString(startTime)) {
      return res.status(400).json({
        message: "startTime must be in HH:mm format",
      });
    }

    const startDateTime = toIndiaDate(date, startTime);
    const appointmentDateTime = toIndiaDate(date);

    if (!startDateTime || !appointmentDateTime) {
      return res.status(400).json({
        message: "Invalid appointment date or time",
      });
    }

    if (startDateTime <= new Date()) {
      return res.status(400).json({
        message: "Appointment must be scheduled in the future",
      });
    }

    const { service, provider, error } = await getActiveServiceAndProvider(
      serviceId,
      providerId,
    );

    if (error) {
      return res.status(error.status).json({ message: error.message });
    }

    if (!Number.isFinite(service.duration) || service.duration <= 0) {
      return res.status(400).json({
        message: "The selected service has an invalid duration",
      });
    }

    const endTime = getEndTime(startTime, service.duration);

    if (!endTime) {
      return res.status(400).json({
        message: "Appointment cannot extend past midnight",
      });
    }

    const endDateTime = toIndiaDate(date, endTime);

    if (!endDateTime) {
      return res.status(400).json({
        message: "Invalid appointment end time",
      });
    }

    const availability = await checkProviderAvailability({
      provider,
      appointmentDate: appointmentDateTime,
      startTime: startDateTime,
      endTime: endDateTime,
    });

    return res.status(200).json({
      available: availability.available,
      reason: availability.reason ?? null,
      providerId,
      date,
      startTime,
      endTime,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("service", "name duration price")
      .populate("provider", "name")
      .sort({ startTime: 1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get all bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch appointments.",
    });
  }
};

export const getAvailableSlots = async (req, res, next) => {
  try {
    const { serviceId, date } = req.query;

    if (!serviceId || !date) {
      return res.status(400).json({
        message: "serviceId and date are required",
      });
    }

    if (!isValidObjectId(serviceId)) {
      return res.status(400).json({
        message: "Invalid serviceId",
      });
    }

    if (!isValidDateString(date)) {
      return res.status(400).json({
        message: "date must be a valid YYYY-MM-DD date",
      });
    }

    const appointmentDateTime = toIndiaDate(date);

    if (!appointmentDateTime) {
      return res.status(400).json({
        message: "Invalid appointment date",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        message: "Active service not found",
      });
    }

    if (!Number.isFinite(service.duration) || service.duration <= 0) {
      return res.status(400).json({
        message: "The selected service has an invalid duration",
      });
    }

    const assignments = await ProviderService.find({
      service: serviceId,
      isActive: true,
    }).select("provider");

    const providerIds = assignments.map((item) => item.provider);

    const providers = await Provider.find({
      _id: { $in: providerIds },
      isActive: true,
    });

    const weekday = getWeekdayFromDateString(date);
    const slots = [];
    const now = new Date();

    for (const provider of providers) {
      const periods =
        provider.weeklySchedule.find((item) => item.dayOfWeek === weekday)
          ?.workingPeriods ?? [];

      for (const period of periods) {
        if (
          !isValidTimeString(period.startTime) ||
          !isValidTimeString(period.endTime)
        ) {
          continue;
        }

        const periodStart = timeToMinutes(period.startTime);
        const periodEnd = timeToMinutes(period.endTime);

        for (
          let start = periodStart;
          start + service.duration <= periodEnd;
          start += 15
        ) {
          const startTime = minutesToTime(start);
          const endTime = minutesToTime(start + service.duration);

          const startDateTime = toIndiaDate(date, startTime);
          const endDateTime = toIndiaDate(date, endTime);

          if (!startDateTime || !endDateTime || startDateTime <= now) {
            continue;
          }

          const availability = await checkProviderAvailability({
            provider,
            appointmentDate: appointmentDateTime,
            startTime: startDateTime,
            endTime: endDateTime,
          });

          if (availability.available) {
            slots.push({
              providerId: provider._id,
              providerName: provider.name,
              startTime,
              endTime,
            });
          }
        }
      }
    }

    return res.status(200).json({
      date,
      serviceId,
      slots,
    });
  } catch (error) {
    next(error);
  }
};
