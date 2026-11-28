// import Service from "../models/Service.js";
// import Provider from "../models/Provider.js";
// import ProviderService from "../models/ProviderService.js";
// import Booking from "../models/Booking.js";
// import { checkProviderAvailability } from "../utils/checkProviderAvailability.js";
// import mongoose from "mongoose";

// export const confirmAppointment = async (req, res, next) => {
//   try {
//     const {
//       confirmed,
//       serviceId,
//       providerId,
//       appointmentDate,
//       startTime,
//       notes,
//     } = req.body;

//     if (confirmed !== true) {
//       return res.status(400).json({
//         message: "Appointment confirmation is required",
//       });
//     }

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

//     if (
//       appointmentDay.getFullYear() !== year ||
//       appointmentDay.getMonth() !== month - 1 ||
//       appointmentDay.getDate() !== day
//     ) {
//       return res.status(400).json({ message: "Invalid appointmentDate" });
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

//     const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(
//       endMinutes % 60
//     ).padStart(2, "0")}`;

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
//       message: "Appointment confirmed",
//       booking,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // Update an existing appointment status.
// export const updateBookingStatus = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { status } = req.body;

//     const allowedStatuses = [
//       "Pending",
//       "Confirmed",
//       "Completed",
//       "Cancelled",
//     ];

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid booking ID.",
//       });
//     }

//     if (!allowedStatuses.includes(status)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid appointment status.",
//       });
//     }

//     const booking = await Booking.findById(id);

//     if (!booking) {
//       return res.status(404).json({
//         success: false,
//         message: "Appointment not found.",
//       });
//     }

//     booking.status = status;
//     await booking.save();

//     // Fetch the updated booking with customer and service details.
//     const updatedBooking = await Booking.findById(id)
//       .populate("user", "name email")
//       .populate("service", "name duration price");

//     return res.status(200).json({
//       success: true,
//       message: `Appointment status updated to ${status}.`,
//       booking: updatedBooking,
//     });
//   } catch (error) {
//     console.error("Update booking status error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to update appointment status.",
//     });
//   }
// };


import mongoose from "mongoose";
import Service from "../models/Service.js";
import Provider from "../models/Provider.js";
import ProviderService from "../models/ProviderService.js";
import Booking from "../models/Booking.js";
import { checkProviderAvailability } from "../utils/checkProviderAvailability.js";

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

// Interprets the supplied date and time as India Standard Time (UTC+05:30).
const toIndiaDate = (date, time = "00:00") => {
  if (!isValidDateString(date) || !isValidTimeString(time)) {
    return null;
  }

  const parsed = new Date(`${date}T${time}:00+05:30`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const getAuthenticatedUserId = (req) => req.user?._id || req.user?.id;

const getEndTime = (startTime, duration) => {
  const [hours, minutes] = startTime.split(":").map(Number);
  const endMinutes = hours * 60 + minutes + duration;

  if (endMinutes > 24 * 60) {
    return null;
  }

  return `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(
    endMinutes % 60,
  ).padStart(2, "0")}`;
};

export const confirmAppointment = async (req, res, next) => {
  try {
    const {
      confirmed,
      serviceId,
      providerId,
      appointmentDate,
      startTime,
      notes,
    } = req.body;

    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        message: "Authentication is required",
      });
    }

    if (confirmed !== true) {
      return res.status(400).json({
        message: "Appointment confirmation is required",
      });
    }

    if (!serviceId || !providerId || !appointmentDate || !startTime) {
      return res.status(400).json({
        message:
          "serviceId, providerId, appointmentDate, and startTime are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(serviceId) ||
      !mongoose.Types.ObjectId.isValid(providerId)
    ) {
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

    const appointmentDateTime = toIndiaDate(appointmentDate);
    const startDateTime = toIndiaDate(appointmentDate, startTime);

    if (!appointmentDateTime || !startDateTime) {
      return res.status(400).json({
        message: "Invalid appointment date or time",
      });
    }

    if (startDateTime <= new Date()) {
      return res.status(400).json({
        message: "Appointment must be scheduled in the future",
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

    const provider = await Provider.findOne({
      _id: providerId,
      isActive: true,
    });

    if (!provider) {
      return res.status(404).json({
        message: "Active provider not found",
      });
    }

    const assignment = await ProviderService.findOne({
      provider: providerId,
      service: serviceId,
      isActive: true,
    });

    if (!assignment) {
      return res.status(400).json({
        message: "This provider does not offer the selected service",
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
      message: "Appointment confirmed",
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// Update an existing appointment status.
export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Completed",
      "Cancelled",
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status.",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    booking.status = status;
    await booking.save();

    const updatedBooking = await Booking.findById(id)
      .populate("user", "name email")
      .populate("service", "name duration price")
      .populate("provider", "name");

    return res.status(200).json({
      success: true,
      message: `Appointment status updated to ${status}.`,
      booking: updatedBooking,
    });
  } catch (error) {
    console.error("Update booking status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update appointment status.",
    });
  }
};