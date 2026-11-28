// import Conversation from "../models/Conversation.js";
// import stringSimilarity from "string-similarity";
// import Service from "../models/Service.js";

// import Booking from "../models/Booking.js";
// import generateAIResponse from "../services/ollamaService.js";
// import Provider from "../models/Provider.js";
// import ProviderService from "../models/ProviderService.js";
// import { checkProviderAvailability } from "../utils/checkProviderAvailability.js";

// const TIME_ZONE = "Asia/Kolkata";

// const emptyPendingBooking = () => ({
//   service: null,
//   provider: null,
//   appointmentDate: null,
//   startTime: null,
//   notes: "",
//   awaitingConfirmation: false,
// });

// const emptyPendingCancellation = () => ({
//   booking: null,

//   bookingOptions: [],

//   awaitingSelection: false,

//   awaitingConfirmation: false,
// });

// const normalize = (value = "") =>
//   value
//     .trim()
//     .toLowerCase()
//     .replace(/[.!?]+$/, "")
//     .trim();

// const isGreeting = (message) =>
//   /^(hi|hello|hey|good morning|good afternoon|good evening|howdy)[!. ]*$/i.test(
//     message.trim(),
//   );

// const isPositiveConfirmation = (message) =>
//   /^(yes|yes please|confirm|confirm booking|book it|go ahead|proceed|i confirm|please book|sure|okay|ok)$/i.test(
//     normalize(message),
//   );

// const isNegativeConfirmation = (message) =>
//   /^(no|no thanks|cancel|don't book|do not book|not now|change it|choose another time|nope)$/i.test(
//     normalize(message),
//   );

// const isCancellationRequest = (message) =>
//   /\b(cancel my appointment|cancel my booking|cancel appointment|cancel booking|cancel an appointment|cancel an existing appointment|cancellation|cancelation)\b/i.test(
//     message,
//   );

// const isRefusalToBook = (message) =>
//   /\b(i don't want to book|i dont want to book|do not book|don't book|dont book|no booking|i don't need an appointment|i dont need an appointment)\b/i.test(
//     message,
//   );

// const isAvailabilityRequest = (message) =>
//   /\b(availability|available slots?|free slots?|what times are available|which times are available|when can i book|what times can i book)\b/i.test(
//     message,
//   );

// const isBookingRequest = (message) =>
//   /\b(book|booking|book me|book an appointment|book a service|make an appointment|schedule|schedule an appointment|reserve|reserve a slot|appointment for|i want to book|i'd like to book|i would like to book|i wanna book|i need an appointment|get an appointment|set up an appointment)\b/i.test(
//     message,
//   );

// const isSimpleNumber = (message) => /^[1-9]\d*$/.test(message.trim());

// const getLocalDateParts = (date = new Date()) => {
//   const parts = new Intl.DateTimeFormat("en-GB", {
//     timeZone: TIME_ZONE,

//     year: "numeric",

//     month: "2-digit",

//     day: "2-digit",
//   }).formatToParts(date);

//   const values = Object.fromEntries(
//     parts.map(({ type, value }) => [type, value]),
//   );

//   return {
//     year: Number(values.year),

//     month: Number(values.month),

//     day: Number(values.day),
//   };
// };

// const addCalendarDays = (parts, days) => {
//   const date = new Date(
//     Date.UTC(parts.year, parts.month - 1, parts.day + days),
//   );

//   return {
//     year: date.getUTCFullYear(),

//     month: date.getUTCMonth() + 1,

//     day: date.getUTCDate(),
//   };
// };

// const getIndiaDate = (year, month, day, hour, minute) => {
//   const date = new Date(
//     `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00+05:30`,
//   );

//   if (Number.isNaN(date.getTime())) return null;

//   const parts = new Intl.DateTimeFormat("en-GB", {
//     timeZone: TIME_ZONE,

//     year: "numeric",

//     month: "2-digit",

//     day: "2-digit",

//     hour: "2-digit",

//     minute: "2-digit",

//     hourCycle: "h23",
//   }).formatToParts(date);

//   const values = Object.fromEntries(
//     parts.map(({ type, value }) => [type, value]),
//   );

//   if (
//     Number(values.year) !== year ||
//     Number(values.month) !== month ||
//     Number(values.day) !== day ||
//     Number(values.hour) !== hour ||
//     Number(values.minute) !== minute
//   ) {
//     return null;
//   }

//   return date;
// };

// const lastMatch = (text, regex) => {
//   const matches = [...text.matchAll(regex)];

//   return matches.length ? matches[matches.length - 1] : null;
// };

// const parseAppointmentDateTime = (input) => {
//   const text = input.toLowerCase();
//   const today = getLocalDateParts();

//   const months = [
//     "jan",
//     "feb",
//     "mar",
//     "apr",
//     "may",
//     "jun",
//     "jul",
//     "aug",
//     "sep",
//     "oct",
//     "nov",
//     "dec",
//   ];

//   let dateParts = null;
//   let dateFound = false;

//   const relativeMatches = [
//     ...text.matchAll(/\b(day after tomorrow|tomorrow|today)\b/g),
//   ];

//   const relative = relativeMatches.at(-1);

//   const iso = lastMatch(text, /\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/g);

//   const slash = lastMatch(text, /\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/g);

//   const named = lastMatch(
//     text,
//     /\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:,?\s+(20\d{2}))?\b/gi,
//   );

//   const monthFirst = lastMatch(
//     text,
//     /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(20\d{2}))?\b/gi,
//   );

//   const weekdays = {
//     sunday: 0,
//     monday: 1,
//     tuesday: 2,
//     wednesday: 3,
//     thursday: 4,
//     friday: 5,
//     saturday: 6,
//   };

//   const weekday = lastMatch(
//     text,
//     /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/g,
//   );

//   const dateCandidates = [
//     relative && {
//       index: relative.index,
//       kind: "relative",
//       match: relative,
//     },
//     iso && {
//       index: iso.index,
//       kind: "iso",
//       match: iso,
//     },
//     slash && {
//       index: slash.index,
//       kind: "slash",
//       match: slash,
//     },
//     named && {
//       index: named.index,
//       kind: "named",
//       match: named,
//     },
//     // Only use month-first if a day-first date was not found.
//     !named &&
//       monthFirst && {
//         index: monthFirst.index,
//         kind: "monthFirst",
//         match: monthFirst,
//       },
//     weekday && {
//       index: weekday.index,
//       kind: "weekday",
//       match: weekday,
//     },
//   ].filter(Boolean);

//   dateCandidates.sort((a, b) => a.index - b.index);

//   console.log("INPUT:", text);
//   console.log(
//     "DATE CANDIDATES:",
//     dateCandidates.map((item) => ({
//       kind: item.kind,
//       match: item.match[0],
//       index: item.index,
//     })),
//   );

//   const chosen = dateCandidates.at(-1);

//   if (chosen) {
//     const { kind, match } = chosen;

//     if (kind === "relative") {
//       const word = match[1];

//       dateParts =
//         word === "today"
//           ? today
//           : addCalendarDays(today, word === "tomorrow" ? 1 : 2);

//       dateFound = true;
//     } else if (kind === "iso") {
//       dateParts = {
//         year: Number(match[1]),
//         month: Number(match[2]),
//         day: Number(match[3]),
//       };

//       dateFound = true;
//     } else if (kind === "slash") {
//       dateParts = {
//         day: Number(match[1]),
//         month: Number(match[2]),
//         year: Number(match[3]),
//       };

//       dateFound = true;
//     } else if (kind === "named" || kind === "monthFirst") {
//       const monthText = (kind === "named" ? match[2] : match[1])
//         .slice(0, 3)
//         .toLowerCase();

//       const day = Number(kind === "named" ? match[1] : match[2]);

//       const month = months.indexOf(monthText) + 1;

//       let year = Number(match[3] || today.year);

//       if (!match[3]) {
//         const endOfDay = getIndiaDate(year, month, day, 23, 59);

//         if (!endOfDay) {
//           return {
//             dateFound: false,
//             timeFound: false,
//             date: null,
//           };
//         }

//         if (endOfDay < new Date()) {
//           year += 1;
//         }
//       }

//       dateParts = { year, month, day };
//       dateFound = true;
//     } else if (kind === "weekday") {
//       const currentWeekday = new Date(
//         Date.UTC(today.year, today.month - 1, today.day),
//       ).getUTCDay();

//       let daysAhead = (weekdays[match[1]] - currentWeekday + 7) % 7;

//       if (daysAhead === 0) {
//         daysAhead = 7;
//       }

//       dateParts = addCalendarDays(today, daysAhead);
//       dateFound = true;
//     }
//   }

//   const timeCandidates = [
//     ...text.matchAll(
//       /\b(1[0-2]|0?[1-9])(?::([0-5]\d))?\s*(am|pm)\b|\b([01]?\d|2[0-3]):([0-5]\d)\b/gi,
//     ),
//   ];

//   const time = timeCandidates.at(-1);
//   const timeFound = Boolean(time);

//   if (!dateFound || !dateParts) {
//     return { dateFound, timeFound, date: null };
//   }

//   if (!timeFound) {
//     const date = getIndiaDate(
//       dateParts.year,
//       dateParts.month,
//       dateParts.day,
//       0,
//       0,
//     );

//     return { dateFound, timeFound, date };
//   }

//   let hour;
//   let minute;

//   if (time[3]) {
//     hour = Number(time[1]);
//     minute = Number(time[2] || 0);

//     if (time[3].toLowerCase() === "pm" && hour !== 12) {
//       hour += 12;
//     }

//     if (time[3].toLowerCase() === "am" && hour === 12) {
//       hour = 0;
//     }
//   } else {
//     hour = Number(time[4]);
//     minute = Number(time[5]);
//   }

//   const date = getIndiaDate(
//     dateParts.year,
//     dateParts.month,
//     dateParts.day,
//     hour,
//     minute,
//   );

//   return { dateFound, timeFound, date };
// };

// const formatAppointmentTime = (date) =>
//   new Intl.DateTimeFormat("en-IN", {
//     timeZone: TIME_ZONE,

//     weekday: "long",

//     day: "numeric",

//     month: "short",

//     year: "numeric",

//     hour: "numeric",

//     minute: "2-digit",

//     hour12: true,
//   }).format(new Date(date));

// const clearPendingBooking = (conversation) => {
//   // Mutate in place so references captured earlier in this request are cleared too.
//   if (conversation.pendingBooking) {
//     Object.assign(conversation.pendingBooking, emptyPendingBooking());
//   } else {
//     conversation.pendingBooking = emptyPendingBooking();
//   }
// };

// const clearPendingCancellation = (conversation) => {
//   conversation.pendingCancellation = emptyPendingCancellation();
// };

// const addConversationTurn = (conversation, userMessage, assistantMessage) => {
//   conversation.messages.push(
//     { role: "user", content: userMessage },

//     { role: "assistant", content: assistantMessage },
//   );

//   conversation.messages = conversation.messages.slice(-50);
// };

// const replyWithConversation = async (
//   res,

//   conversation,

//   userMessage,

//   assistantMessage,

//   extra = {},
// ) => {
//   addConversationTurn(conversation, userMessage, assistantMessage);

//   await conversation.save();

//   return res.status(200).json({
//     success: true,

//     reply: assistantMessage,

//     ...extra,
//   });
// };

// const findServiceFromMessage = (message, services) => {
//   const normalizedMessage = normalize(message);

//   // First, prefer an exact service-name match.
//   const exactMatch = services
//     .filter((service) => normalizedMessage.includes(normalize(service.name)))
//     .sort((a, b) => b.name.length - a.name.length)[0];

//   if (exactMatch) return exactMatch;

//   // Next, check individual words for likely spelling mistakes.
//   const words = normalizedMessage.split(/\s+/);
//   let bestMatch = null;
//   let bestScore = 0;

//   for (const service of services) {
//     const serviceName = normalize(service.name);
//     const serviceWords = serviceName.split(/\s+/);

//     for (const word of words) {
//       // Avoid matching very short words accidentally.
//       if (word.length < 4) continue;

//       for (const serviceWord of serviceWords) {
//         if (serviceWord.length < 4) continue;

//         const score = stringSimilarity.compareTwoStrings(word, serviceWord);

//         if (score > bestScore) {
//           bestScore = score;
//           bestMatch = service;
//         }
//       }
//     }
//   }

//   // Only accept sufficiently close spelling matches.
//   return bestScore >= 0.65 ? bestMatch : null;
// };

// const formatServices = (services) =>
//   services

//     .map(
//       (service) =>
//         `• ${service.name} — ${service.duration} minutes — ₹${service.price}`,
//     )

//     .join("\n");

// const formatBookingOption = (booking, index) =>
//   `${index + 1}. ${booking.service?.name || "Service"} — ${formatAppointmentTime(
//     booking.startTime,
//   )} — ${booking.status}`;

// const getBookingContext = (conversation, currentMessage, services) => {
//   const previous = (conversation.messages || []).filter(
//     (item) => item.role === "user",
//   );

//   let startIndex = -1;

//   previous.forEach((item, index) => {
//     if (
//       isBookingRequest(item.content) ||
//       findServiceFromMessage(item.content, services)
//     ) {
//       startIndex = index;
//     }
//   });

//   const contextMessages =
//     startIndex >= 0
//       ? previous.slice(startIndex).map((item) => item.content)
//       : [];

//   contextMessages.push(currentMessage);

//   return contextMessages.join(" ");
// };

// export const chatWithAI = async (req, res) => {
//   try {
//     const { message } = req.body;

//     if (typeof message !== "string" || !message.trim()) {
//       return res.status(400).json({
//         success: false,

//         message: "Please provide a message.",
//       });
//     }

//     const userMessage = message.trim();
//     const parsedCurrent = parseAppointmentDateTime(userMessage);

//     if (userMessage.length > 2000) {
//       return res.status(400).json({
//         success: false,

//         message: "Message must be 2000 characters or fewer.",
//       });
//     }

//     if (!req.user?._id) {
//       return res.status(401).json({
//         success: false,

//         message: "Please log in to use the appointment assistant.",
//       });
//     }

//     let conversation = await Conversation.findOne({
//       user: req.user._id,

//       isActive: true,
//     });

//     if (!conversation) {
//       conversation = await Conversation.create({
//         user: req.user._id,

//         messages: [],

//         pendingBooking: emptyPendingBooking(),

//         pendingCancellation: emptyPendingCancellation(),
//       });
//     }

//     const services = await Service.find({ isActive: true })

//       .select("name description duration price")

//       .lean();

//     if (!conversation.pendingBooking) {
//       conversation.pendingBooking = emptyPendingBooking();
//     }

//     if (!conversation.pendingCancellation) {
//       conversation.pendingCancellation = emptyPendingCancellation();
//     }

//     const pending = conversation.pendingBooking;

//     const cancellation = conversation.pendingCancellation;

//     if (typeof conversation.awaitingAnotherBooking !== "boolean") {
//       conversation.awaitingAnotherBooking = false;
//     }

//     if (isGreeting(userMessage)) {
//       clearPendingBooking(conversation);

//       clearPendingCancellation(conversation);

//       return replyWithConversation(
//         res,

//         conversation,

//         userMessage,

//         "Hi! How can I help you today? You can ask about our services, prices, or appointments.",
//       );
//     }

//     // Cancellation

//     if (isCancellationRequest(userMessage)) {
//       clearPendingBooking(conversation);

//       const bookings = await Booking.find({
//         user: req.user._id,

//         status: { $in: ["Pending", "Confirmed"] },

//         startTime: { $gt: new Date() },
//       })

//         .populate("service", "name")

//         .sort({ startTime: 1 })

//         .limit(10);

//       if (!bookings.length) {
//         clearPendingCancellation(conversation);

//         return replyWithConversation(
//           res,

//           conversation,

//           userMessage,

//           "You don't have any upcoming appointments that can be cancelled.",
//         );
//       }

//       conversation.pendingCancellation = {
//         booking: null,

//         bookingOptions: bookings.map((booking) => booking._id),

//         awaitingSelection: true,

//         awaitingConfirmation: false,
//       };

//       return replyWithConversation(
//         res,

//         conversation,

//         userMessage,

//         `Which appointment would you like to cancel?\n\n${bookings

//           .map(formatBookingOption)

//           .join("\n")}\n\nReply with the appointment number.`,
//       );
//     }

//     if (cancellation.awaitingSelection || cancellation.awaitingConfirmation) {
//       if (isNegativeConfirmation(userMessage)) {
//         clearPendingCancellation(conversation);

//         return replyWithConversation(
//           res,

//           conversation,

//           userMessage,

//           "Cancellation stopped. Your appointment has not been changed.",
//         );
//       }

//       if (
//         cancellation.awaitingConfirmation &&
//         isPositiveConfirmation(userMessage)
//       ) {
//         const booking = await Booking.findOne({
//           _id: cancellation.booking,

//           user: req.user._id,

//           status: { $in: ["Pending", "Confirmed"] },

//           startTime: { $gt: new Date() },
//         }).populate("service", "name");

//         if (!booking) {
//           clearPendingCancellation(conversation);

//           return replyWithConversation(
//             res,

//             conversation,

//             userMessage,

//             "I couldn't cancel that appointment because its status may have changed. Please check My Appointments.",
//           );
//         }

//         booking.status = "Cancelled";

//         await booking.save();

//         clearPendingCancellation(conversation);

//         return replyWithConversation(
//           res,

//           conversation,

//           userMessage,

//           `Your appointment has been cancelled successfully.\n\nService: ${
//             booking.service?.name || "Service"
//           }\nDate and time: ${formatAppointmentTime(booking.startTime)}`,

//           {
//             cancellationCompleted: true,

//             bookingId: booking._id.toString(),
//           },
//         );
//       }

//       if (cancellation.awaitingSelection && isSimpleNumber(userMessage)) {
//         const options = cancellation.bookingOptions || [];

//         const index = Number(userMessage) - 1;

//         if (index < 0 || index >= options.length) {
//           return replyWithConversation(
//             res,

//             conversation,

//             userMessage,

//             `Please choose a number between 1 and ${options.length}.`,
//           );
//         }

//         const booking = await Booking.findOne({
//           _id: options[index],

//           user: req.user._id,

//           status: { $in: ["Pending", "Confirmed"] },

//           startTime: { $gt: new Date() },
//         }).populate("service", "name");

//         if (!booking) {
//           clearPendingCancellation(conversation);

//           return replyWithConversation(
//             res,

//             conversation,

//             userMessage,

//             "That appointment is no longer eligible for cancellation. Ask me to cancel again to see your current appointments.",
//           );
//         }

//         conversation.pendingCancellation = {
//           booking: booking._id,

//           bookingOptions: options,

//           awaitingSelection: false,

//           awaitingConfirmation: true,
//         };

//         return replyWithConversation(
//           res,

//           conversation,

//           userMessage,

//           `Please confirm cancellation:\n\nService: ${
//             booking.service?.name || "Service"
//           }\nDate and time: ${formatAppointmentTime(
//             booking.startTime,
//           )}\n\nReply yes to cancel or no to keep the appointment.`,
//         );
//       }

//       return replyWithConversation(
//         res,

//         conversation,

//         userMessage,

//         cancellation.awaitingSelection
//           ? "Reply with the appointment number you want to cancel, or type 'no' to stop."
//           : "Reply 'yes' to confirm cancellation or 'no' to keep your appointment.",
//       );
//     }

//     if (conversation.awaitingAnotherBooking) {
//       if (isNegativeConfirmation(userMessage)) {
//         conversation.awaitingAnotherBooking = false;

//         return replyWithConversation(
//           res,
//           conversation,
//           userMessage,
//           "No problem! Your appointment is saved. Thank you for booking with us.",
//         );
//       }

//       if (isPositiveConfirmation(userMessage)) {
//         conversation.awaitingAnotherBooking = false;
//         clearPendingBooking(conversation);

//         return replyWithConversation(
//           res,
//           conversation,
//           userMessage,
//           `Sure! Which service would you like to book next?\n\n${formatServices(
//             services,
//           )}\n\nPlease type the service name.`,
//         );
//       }
//     }

//     if (pending.awaitingConfirmation) {
//       if (isNegativeConfirmation(userMessage)) {
//         clearPendingBooking(conversation);

//         return replyWithConversation(
//           res,

//           conversation,

//           userMessage,

//           "No problem. Nothing has been booked. Tell me another date and time whenever you're ready.",
//         );
//       }

//       if (isPositiveConfirmation(userMessage)) {
//         if (
//           !pending.service ||
//           !pending.provider ||
//           !pending.appointmentDate ||
//           !pending.startTime
//         ) {
//           clearPendingBooking(conversation);

//           return replyWithConversation(
//             res,
//             conversation,
//             userMessage,
//             "I cannot confirm this booking because the service or appointment time is missing. Please start a new booking.",
//           );
//         }

//         const service = await Service.findOne({
//           _id: pending.service,

//           isActive: true,
//         });

//         const start = new Date(pending.startTime);

//         if (!service || Number.isNaN(start.getTime()) || start <= new Date()) {
//           clearPendingBooking(conversation);

//           return replyWithConversation(
//             res,

//             conversation,

//             userMessage,

//             "That service or appointment time is no longer valid. Please start a new booking with a future date and time.",
//           );
//         }

//         const end = new Date(start.getTime() + service.duration * 60 * 1000);

//         // Recheck availability immediately before creating the booking.

//         const provider = await Provider.findOne({
//           _id: pending.provider,
//           isActive: true,
//         });

//         if (!provider) {
//           clearPendingBooking(conversation);

//           return replyWithConversation(
//             res,
//             conversation,
//             userMessage,
//             "The selected provider is no longer available. Please start again and choose another appointment time.",
//           );
//         }

//         const providerService = await ProviderService.findOne({
//           provider: provider._id,
//           service: service._id,
//           isActive: true,
//         });

//         if (!providerService) {
//           clearPendingBooking(conversation);

//           return replyWithConversation(
//             res,
//             conversation,
//             userMessage,
//             "The selected provider is no longer assigned to this service. Please start again and choose another appointment time.",
//           );
//         }
//         const availability = await checkProviderAvailability({
//           provider,
//           appointmentDate: start,
//           startTime: start,
//           endTime: end,
//         });

//         console.log({
//           provider: provider.name,
//           start,
//           end,
//           availability,
//         });

//         if (!availability.available) {
//           clearPendingBooking(conversation);

//           return replyWithConversation(
//             res,
//             conversation,
//             userMessage,
//             "That appointment time is no longer available. Please start again and choose another date or time.",
//           );
//         }

//         const booking = await Booking.create({
//           user: req.user._id,

//           service: service._id,
//           provider: provider._id,

//           appointmentDate: start,

//           startTime: start,

//           endTime: end,

//           notes: pending.notes || "",

//           totalAmount: service.price,

//           status: "Pending",
//         });

//         clearPendingBooking(conversation);

//         conversation.awaitingAnotherBooking = true;
//         return replyWithConversation(
//           res,

//           conversation,

//           userMessage,

//           `Your appointment request has been saved successfully!\n\nService: ${
//             service.name
//           }\nDate and time: ${formatAppointmentTime(
//             start,
//           )}\nDuration: ${service.duration} minutes\nPrice: ₹${
//             service.price
//           }\nStatus: Pending\n\nYou can view it in My Appointments.`,

//           {
//             bookingCreated: true,

//             bookingId: booking._id.toString(),

//             pendingConfirmation: false,
//           },
//         );
//       }

//       // A new request must not accidentally confirm an older proposal.

//       if (
//         isBookingRequest(userMessage) ||
//         findServiceFromMessage(userMessage, services)
//       ) {
//         clearPendingBooking(conversation);
//       } else {
//         const parsedCorrection = parseAppointmentDateTime(userMessage);

//         if (parsedCorrection.dateFound || parsedCorrection.timeFound) {
//           pending.awaitingConfirmation = false;
//           pending.provider = null;
//           pending.appointmentDate = null;
//           pending.startTime = null;
//         } else {
//           return replyWithConversation(
//             res,

//             conversation,

//             userMessage,

//             "I haven't booked anything yet. Reply yes to confirm the proposed appointment, no to cancel it, or provide a new date and time.",
//           );
//         }
//       }
//     }

//     if (isRefusalToBook(userMessage)) {
//       clearPendingBooking(conversation);

//       return replyWithConversation(
//         res,

//         conversation,

//         userMessage,

//         "Understood. I won't start a booking. You can still ask me about our services.",
//       );
//     }

//     const mentionedService = findServiceFromMessage(userMessage, services);

//     if (mentionedService) {
//       conversation.lastServiceDiscussed = mentionedService._id;
//     }

//     // Continue an active booking only when the user supplies date/time details.

//     const hasActiveBooking =
//       Boolean(pending.service) && !pending.awaitingConfirmation;

//     const isBookingContinuation =
//       hasActiveBooking && (parsedCurrent.dateFound || parsedCurrent.timeFound);

//     const serviceAndDateTime =
//       Boolean(mentionedService) &&
//       parsedCurrent.dateFound &&
//       parsedCurrent.timeFound;

//     if (isAvailabilityRequest(userMessage) || isAvailabilityFollowUp) {
//       const lastAssistantMessage =
//         [...(conversation.messages || [])]
//           .reverse()
//           .find((item) => item.role === "assistant")?.content || "";

//       const isAvailabilityFollowUp =
//         /which service would you like to check availability for/i.test(
//           lastAssistantMessage,
//         ) && Boolean(mentionedService);

//       let availabilityService = mentionedService;

//       if (!availabilityService && conversation.lastServiceDiscussed) {
//         availabilityService = await Service.findOne({
//           _id: conversation.lastServiceDiscussed,
//           isActive: true,
//         }).lean();
//       }
//       if (!mentionedService) {
//         return replyWithConversation(
//           res,
//           conversation,
//           userMessage,
//           "Which service would you like to check availability for?",
//         );
//       }

//       if (!parsedCurrent.dateFound || !parsedCurrent.date) {
//         return replyWithConversation(
//           res,
//           conversation,
//           userMessage,
//           `What date would you like to check for ${mentionedService.name}?`,
//         );
//       }

//       const providerServices = await ProviderService.find({
//         service: mentionedService._id,
//         isActive: true,
//       }).select("provider");

//       const providerIds = providerServices.map((item) => item.provider);

//       const providers = await Provider.find({
//         _id: { $in: providerIds },
//         isActive: true,
//       });

//       const availableSlots = new Map();
//       const durationMs = mentionedService.duration * 60 * 1000;

//       // Check candidate starts every 30 minutes throughout the requested day.
//       for (let minutes = 0; minutes < 24 * 60; minutes += 30) {
//         const start = new Date(
//           parsedCurrent.date.getTime() + minutes * 60 * 1000,
//         );
//         const end = new Date(start.getTime() + durationMs);

//         for (const provider of providers) {
//           const availability = await checkProviderAvailability({
//             provider,
//             appointmentDate: start,
//             startTime: start,
//             endTime: end,
//           });

//           if (availability.available) {
//             availableSlots.set(
//               start.toISOString(),
//               formatAppointmentTime(start),
//             );
//             break;
//           }
//         }

//         // Stop after collecting a manageable number of options.
//         if (availableSlots.size >= 8) break;
//       }

//       const slots = [...availableSlots.values()];

//       return replyWithConversation(
//         res,
//         conversation,
//         userMessage,
//         slots.length
//           ? `Available times for ${mentionedService.name} on ${
//               dateLabel
//             }:\n\n${slots
//               .map((slot) => `• ${slot}`)
//               .join("\n")}\n\nWould you like to book one of these times?`
//           : `I couldn't find an available time for ${mentionedService.name} on that date. Please try another date.`,
//       );

//       // The next update will generate and return actual available time slots.
//     }

//     const bookingIntent =
//       isBookingRequest(userMessage) ||
//       Boolean(isBookingContinuation) ||
//       Boolean(mentionedService);

//     const asksAboutService =
//       Boolean(mentionedService) &&
//       /\b(what|which|tell me|explain|about|describe|details|price|cost|duration|how much|how long)\b/i.test(
//         userMessage,
//       );

//     if (asksAboutService && !isBookingRequest(userMessage)) {
//       return replyWithConversation(
//         res,
//         conversation,
//         userMessage,
//         `${mentionedService.name}\n\n${
//           mentionedService.description ||
//           "No additional description is available."
//         }\n\nDuration: ${mentionedService.duration} minutes\nPrice: ₹${mentionedService.price}\n\nWould you like to book this service?`,
//       );
//     }

//     if (bookingIntent) {
//       conversation.awaitingAnotherBooking = false;

//       if (!services.length) {
//         clearPendingBooking(conversation);

//         return replyWithConversation(
//           res,

//           conversation,

//           userMessage,

//           "There are currently no active services available to book. Please try again later.",
//         );
//       }

//       let selectedService = mentionedService;

//       if (!selectedService && hasActiveBooking) {
//         selectedService = await Service.findOne({
//           _id: pending.service,

//           isActive: true,
//         });
//       }

//       if (!selectedService) {
//         clearPendingBooking(conversation);

//         return replyWithConversation(
//           res,

//           conversation,

//           userMessage,

//           `Which service would you like to book?\n\n${formatServices(
//             services,
//           )}\n\nPlease type the service name.`,
//         );
//       }

//       const contextText =
//         isBookingContinuation && !isBookingRequest(userMessage)
//           ? getBookingContext(conversation, userMessage, services)
//           : userMessage;

//       const parsed = parseAppointmentDateTime(contextText);

//       // DEBUG LOGS — add these three lines
//       console.log("CURRENT MESSAGE:", userMessage);
//       console.log("BOOKING CONTEXT:", contextText);
//       console.log("PARSED DATE/TIME:", parsed);

//       conversation.lastServiceDiscussed = selectedService._id;

//       pending.service = selectedService._id;

//       if (!parsed.dateFound || !parsed.timeFound) {
//         pending.startTime = null;

//         pending.awaitingConfirmation = false;

//         const missing = [];

//         if (!parsed.dateFound) {
//           missing.push("a date (for example, tomorrow or 29 October)");
//         }

//         if (!parsed.timeFound) {
//           missing.push("a time (for example, 4 PM or 16:30)");
//         }

//         return replyWithConversation(
//           res,

//           conversation,

//           userMessage,

//           `Sure! ${selectedService.name} costs ₹${selectedService.price} and takes ${selectedService.duration} minutes. What ${missing.join(
//             " and ",
//           )} would you prefer?`,
//         );
//       }

//       if (!parsed.date) {
//         pending.startTime = null;

//         pending.awaitingConfirmation = false;

//         return replyWithConversation(
//           res,

//           conversation,

//           userMessage,

//           "I couldn't understand that date and time. Try '29 October at 4 PM', '20/10/2026 at 10:00 AM', or '2026-10-20 at 14:30'.",
//         );
//       }

//       if (parsed.date <= new Date()) {
//         pending.startTime = null;

//         pending.awaitingConfirmation = false;

//         return replyWithConversation(
//           res,

//           conversation,

//           userMessage,

//           "That date and time is in the past. Please choose a future date and time.",
//         );
//       }

//       const start = parsed.date;

//       const end = new Date(
//         start.getTime() + selectedService.duration * 60 * 1000,
//       );

//       //   const conflict = await Booking.findOne({
//       //     service: selectedService._id,

//       //     status: { $in: ["Pending", "Confirmed"] },

//       //     startTime: { $lt: end },

//       //     endTime: { $gt: start },
//       //   });

//       //   if (conflict) {
//       //     pending.startTime = null;

//       //     pending.awaitingConfirmation = false;

//       //     return replyWithConversation(
//       //       res,

//       //       conversation,

//       //       userMessage,

//       //       `${formatAppointmentTime(
//       //         start,
//       //       )} is not available for ${selectedService.name}. Please choose another date and time.`,
//       //     );
//       //   }

//       //   pending.startTime = start;

//       //   pending.awaitingConfirmation = true;

//       //   return replyWithConversation(
//       //     res,

//       //     conversation,

//       //     userMessage,

//       //     `Please review your appointment request:\n\nService: ${
//       //       selectedService.name
//       //     }\nDate and time: ${formatAppointmentTime(start)}\nDuration: ${
//       //       selectedService.duration
//       //     } minutes\nPrice: ₹${
//       //       selectedService.price
//       //     }\n\nWould you like to confirm this booking? Reply yes to save the appointment or no to cancel this request.`,

//       //     {
//       //       pendingConfirmation: true,

//       //       proposedAppointment: {
//       //         serviceName: selectedService.name,

//       //         startTime: start.toISOString(),

//       //         duration: selectedService.duration,

//       //         price: selectedService.price,
//       //       },
//       //     },
//       //   );
//       // }

//       const providerServices = await ProviderService.find({
//         service: selectedService._id,
//         isActive: true,
//       }).select("provider");

//       const providerIds = providerServices.map((item) => item.provider);

//       const providers = await Provider.find({
//         _id: { $in: providerIds },
//         isActive: true,
//       });

//       let selectedProvider = null;

//       for (const provider of providers) {
//         const availability = await checkProviderAvailability({
//           provider,
//           appointmentDate: start,
//           startTime: start,
//           endTime: end,
//         });

//         if (availability.available) {
//           selectedProvider = provider;
//           break;
//         }
//       }

//       if (!selectedProvider) {
//         pending.provider = null;
//         pending.appointmentDate = null;
//         pending.startTime = null;
//         pending.awaitingConfirmation = false;

//         return replyWithConversation(
//           res,
//           conversation,
//           userMessage,
//           `No provider is available for ${selectedService.name} at ${formatAppointmentTime(
//             start,
//           )}. Please choose another date or time.`,
//         );
//       }

//       pending.provider = selectedProvider._id;
//       pending.appointmentDate = start;
//       pending.startTime = start;
//       pending.awaitingConfirmation = true;

//       return replyWithConversation(
//         res,
//         conversation,
//         userMessage,
//         `Please review your appointment request:\n\nService: ${
//           selectedService.name
//         }\nDate and time: ${formatAppointmentTime(start)}\nDuration: ${
//           selectedService.duration
//         } minutes\nPrice: ₹${
//           selectedService.price
//         }\n\nWould you like to confirm this booking? Reply yes to save the appointment or no to cancel this request.`,
//         {
//           pendingConfirmation: true,
//           proposedAppointment: {
//             serviceName: selectedService.name,
//             startTime: start.toISOString(),
//             duration: selectedService.duration,
//             price: selectedService.price,
//           },
//         },
//       );
//     }

//     // if (mentionedService) {
//     //   conversation.pendingBooking.service = mentionedService._id;
//     //   conversation.pendingBooking.startTime = null;
//     //   conversation.pendingBooking.notes = "";
//     //   conversation.pendingBooking.awaitingConfirmation = false;

//     //   return replyWithConversation(
//     //     res,
//     //     conversation,
//     //     userMessage,
//     //     `${mentionedService.name}\n\n${
//     //       mentionedService.description ||
//     //       "No additional description is available."
//     //     }\n\nDuration: ${mentionedService.duration} minutes\nPrice: ₹${mentionedService.price}\n\nWould you like to book this service? Please provide your preferred date and time first.`,
//     //   );
//     // }

//     const systemMessage = {
//       role: "system",

//       content: `You are OmniBook, a friendly appointment and service information assistant.
// Rules:

// - Answer the user's actual question directly and concisely.
// - Use only the active service data below for service details, prices, and durations.
// - Never invent services, prices, dates, times, availability, working hours, or booking status.
// - When asked about a provider's working hours or availability:
//   - Use only the provider's actual saved schedule for the requested date.
//   - Do not assume or invent default hours such as 9 AM–6 PM.
//   - If the schedule was not retrieved, say you cannot confirm the working hours.
//   - Distinguish working hours from available appointment slots. A provider may be working but have no slots available.
//   - Say no slots are available only when the backend availability check actually returns zero slots.
// - Never claim a booking or cancellation has completed.
// - Only the backend can create or cancel appointments.
// - If the user wants to book, ask them to explicitly name the service and provide a date and time.
// - Do not force users into booking when they are asking a general question.
// - If service data does not answer a question, say so.
// - Never present a booking summary as a confirmed appointment unless the backend confirms that the booking was successfully created.
// - If the backend has not created the booking, clearly say that it is not yet booked.
// - Always include the year when displaying an appointment date.
// - Never proceed with a booking for a date or time in the past. Ask the user to provide a future date and time.
// - After the user says "OK", do not imply that the booking was created or changed. Only report the booking status returned by the backend.

// ACTIVE SERVICES:

// ${JSON.stringify(
//   services.map((service) => ({
//     name: service.name,

//     description: service.description,

//     duration: service.duration,

//     price: service.price,
//   })),
// )}`,
//     };

//     const history = (conversation.messages || []).slice(-8).map((item) => ({
//       role: item.role,

//       content: item.content,
//     }));

//     const aiReply = await generateAIResponse([
//       systemMessage,
//       ...history,
//       { role: "user", content: userMessage },
//     ]);

//     // Never let the language model report a booking as complete. Only the
//     // database-backed confirmation branch above can return bookingCreated.
//     const claimsBookingSuccess =
//       /\b(booking|appointment)\b.{0,80}\b(successfully booked|booked successfully|has been booked|is booked|has been confirmed|is confirmed|confirmed successfully)\b/i.test(
//         aiReply || "",
//       );

//     const safeAIReply = claimsBookingSuccess
//       ? "I haven't booked or confirmed anything yet. If you'd like to make an appointment, tell me which service you want and your preferred date and time. I'll check availability and ask you to confirm before saving it."
//       : aiReply ||
//         "I couldn't generate a reply. You can ask about our available services.";

//     return replyWithConversation(res, conversation, userMessage, safeAIReply);
//   } catch (error) {
//     console.error("AI chat error:", error);

//     return res.status(502).json({
//       success: false,

//       message: "The AI assistant is temporarily unavailable. Please try again.",
//     });
//   }
// };


import stringSimilarity from "string-similarity";
import Conversation from "../models/Conversation.js";
import Service from "../models/Service.js";
import Provider from "../models/Provider.js";
import ProviderService from "../models/ProviderService.js";
import Booking from "../models/Booking.js";
import generateAIResponse from "../services/ollamaService.js";
import { checkProviderAvailability } from "../utils/checkProviderAvailability.js";
import {
  formatDateLabel,
  formatDateTime,
  formatTimeOnly,
  getIndiaDateKey,
  minutesToTime,
  parseDateTime,
  timeToMinutes,
  toIndiaDate,
  getWeekday,
} from "../utils/aiDateTimeParser.js";

/*
 * How this assistant works
 * ------------------------
 * The backend (this file) controls the booking. It decides what to ask next,
 * checks availability, and is the only thing that can create or cancel a
 * booking. The language model (Ollama) is used only for general questions
 * and never changes the database.
 *
 * State between messages is kept in Conversation.pendingBooking and
 * Conversation.pendingCancellation.
 */

const SLOT_STEP_MINUTES = 30;
const MAX_SLOTS_SHOWN = 8;
const PENDING_TTL_MS = 30 * 60 * 1000; // forget half-finished flows after 30 min
const ACTIVE_STATUSES = ["Pending", "Confirmed"];

// ---------------------------------------------------------------------------
// Pending-state helpers
// ---------------------------------------------------------------------------

const emptyPendingBooking = () => ({
  service: null,
  provider: null,
  providerPreferred: false,
  awaitingProvider: false,
  providerOptions: [],
  dateKey: null,
  timeKey: null,
  appointmentDate: null,
  startTime: null,
  notes: "",
  awaitingConfirmation: false,
});

const emptyPendingCancellation = () => ({
  booking: null,
  bookingOptions: [],
  awaitingSelection: false,
  awaitingConfirmation: false,
});

const resetPendingBooking = (conversation) => {
  conversation.pendingBooking = emptyPendingBooking();
};

const resetPendingCancellation = (conversation) => {
  conversation.pendingCancellation = emptyPendingCancellation();
};

const sameId = (a, b) => Boolean(a) && Boolean(b) && String(a) === String(b);

// ---------------------------------------------------------------------------
// Message classification
// ---------------------------------------------------------------------------

const normalize = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/[.!?,]+$/, "")
    .trim();

const isGreeting = (m) =>
  /^(hi|hello|hey|good morning|good afternoon|good evening|howdy)\b[!. ]*$/i.test(
    m.trim(),
  );

const isPositive = (m) =>
  /^(yes|yes please|yep|yeah|y|confirm|confirm booking|yes confirm|book it|go ahead|proceed|i confirm|please book|sure|okay|ok)$/i.test(
    normalize(m),
  );

const isNegative = (m) =>
  /^(no|no thanks|no thank you|nope|n|cancel|stop|never mind|nevermind|don't book|do not book|not now|change it|choose another time)$/i.test(
    normalize(m),
  );

const isAnyProvider = (m) =>
  /^(any|anyone|any one|any provider|no preference|doesn't matter|whoever|first)$/i.test(
    normalize(m),
  );

const isSimpleNumber = (m) => /^[1-9]\d*$/.test(m.trim());

const isCancellationRequest = (m) =>
  /\bcancel(?:l?ation)?\b.*\b(appointments?|bookings?|reservations?)\b|\bcancel\s+(my|an|the|one)\b|\bcancel(?:l?ation)\b/i.test(
    m,
  );

const isListBookingsRequest = (m) =>
  /\b(my|upcoming)\s+(appointments?|bookings?)\b/i.test(m) &&
  !/\b(book|reserve|schedule|cancel)\b/i.test(m);

const isRefusalToBook = (m) =>
  /\b(i\s*don'?t want to book|do not book|don'?t book|no booking|i\s*don'?t need an appointment)\b/i.test(
    m,
  );

const isBookingRequest = (m) =>
  /\b(book|booking|reserve|schedule an?|make an appointment|set up an appointment|need an appointment|want an appointment|get an appointment|appointment for)\b/i.test(
    m,
  );

const isAvailabilityRequest = (m) =>
  /\b(availab\w*|free slots?|open slots?|slots?|when can i|what times? (are|can|is)|which times?)\b/i.test(
    m,
  );

const isServiceListRequest = (m) =>
  /\b(services|service list|what do you (offer|provide)|price list|menu|what can i book)\b/i.test(
    m,
  ) && !/\b(book|reserve|schedule)\b/i.test(m);

const isProviderQuestion = (m) =>
  /\b(providers?|staff|who (provides|offers|does|can)|who is available|which (doctor|stylist|person))\b/i.test(
    m,
  );

const asksAboutService = (m) =>
  /\b(what|which|tell me|explain|about|describe|details|price|cost|duration|how much|how long)\b/i.test(
    m,
  );

// ---------------------------------------------------------------------------
// Matching services and providers mentioned in a message
// ---------------------------------------------------------------------------

const findServiceFromMessage = (message, services) => {
  const text = normalize(message);

  // 1. Full service name appears in the message (longest name wins).
  const exact = services
    .filter((s) => text.includes(normalize(s.name)))
    .sort((a, b) => b.name.length - a.name.length)[0];
  if (exact) return exact;

  // 2. Close spelling of a word in the service name ("hiarcut" -> "Haircut").
  const words = text.split(/\s+/).filter((w) => w.length >= 4);
  let best = null;
  let bestScore = 0;

  for (const service of services) {
    for (const serviceWord of normalize(service.name).split(/\s+/)) {
      if (serviceWord.length < 4) continue;
      for (const word of words) {
        const score = stringSimilarity.compareTwoStrings(word, serviceWord);
        if (score > bestScore) {
          bestScore = score;
          best = service;
        }
      }
    }
  }

  return bestScore >= 0.7 ? best : null;
};

const findProviderFromMessage = (message, providers) => {
  const text = normalize(message);
  const messageWords = text.split(/[^a-z0-9]+/).filter(Boolean);

  // Full name appears.
  const full = providers
    .filter((p) => text.includes(normalize(p.name)))
    .sort((a, b) => b.name.length - a.name.length)[0];
  if (full) return full;

  // A name part matches a whole word ("Dr. Priya Sharma" <- "with priya").
  const titles = new Set(["dr", "mr", "mrs", "ms", "miss", "prof"]);
  const matches = providers.filter((p) =>
    normalize(p.name)
      .split(/[^a-z0-9]+/)
      .filter((part) => part.length >= 3 && !titles.has(part))
      .some((part) => messageWords.includes(part)),
  );
  if (matches.length === 1) return matches[0];

  // Slightly misspelled first name ("priyaa").
  let best = null;
  let bestScore = 0;
  for (const p of providers) {
    for (const part of normalize(p.name).split(/[^a-z0-9]+/)) {
      if (part.length < 5 || titles.has(part)) continue;
      for (const word of messageWords) {
        if (word.length < 5) continue;
        const score = stringSimilarity.compareTwoStrings(word, part);
        if (score > bestScore) {
          bestScore = score;
          best = p;
        }
      }
    }
  }
  return bestScore >= 0.8 ? best : null;
};

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

const formatServices = (services) =>
  services
    .map((s) => `• ${s.name} — ${s.duration} minutes — ₹${s.price}`)
    .join("\n");

const formatBookingOption = (booking, index) =>
  `${index + 1}. ${booking.service?.name || "Service"}${
    booking.provider?.name ? ` with ${booking.provider.name}` : ""
  } — ${formatDateTime(booking.startTime)} — ${booking.status}`;

const addConversationTurn = (conversation, userMessage, assistantMessage) => {
  conversation.messages.push(
    { role: "user", content: userMessage },
    { role: "assistant", content: assistantMessage },
  );
  conversation.messages = conversation.messages.slice(-50);
};

const replyWithConversation = async (
  res,
  conversation,
  userMessage,
  assistantMessage,
  extra = {},
) => {
  addConversationTurn(conversation, userMessage, assistantMessage);
  await conversation.save();
  return res
    .status(200)
    .json({ success: true, reply: assistantMessage, ...extra });
};

// ---------------------------------------------------------------------------
// Data helpers
// ---------------------------------------------------------------------------

const loadActiveProviders = () => Provider.find({ isActive: true });

const getProvidersForService = async (serviceId) => {
  const assignments = await ProviderService.find({
    service: serviceId,
    isActive: true,
  })
    .select("provider")
    .lean();

  const ids = new Set(assignments.map((a) => String(a.provider)));
  const providers = await loadActiveProviders();
  return providers.filter((p) => ids.has(String(p._id)));
};

const isProviderFree = (provider, dateKey, start, end) =>
  checkProviderAvailability({
    provider,
    appointmentDate: toIndiaDate(dateKey, "00:00"),
    startTime: start,
    endTime: end,
  });

/**
 * Free start times on one day. Returns
 * [{ time: "10:00", label: "10:00 AM", providers: [Provider, ...] }, ...]
 */
const getSlotsForDay = async ({ service, providers, dateKey }) => {
  const weekday = getWeekday(dateKey);
  const now = new Date();
  const byTime = new Map();

  await Promise.all(
    providers.map(async (provider) => {
      const exception = provider.dateExceptions?.find(
        (e) => e.date === dateKey,
      );
      if (exception?.isClosed) return;

      const schedule = provider.weeklySchedule?.find(
        (d) => d.dayOfWeek === weekday,
      );
      if (!schedule?.isWorkingDay) return;

      for (const period of schedule.workingPeriods || []) {
        const periodStart = timeToMinutes(period.startTime);
        const periodEnd = timeToMinutes(period.endTime);

        for (
          let m = periodStart;
          m + service.duration <= periodEnd;
          m += SLOT_STEP_MINUTES
        ) {
          const time = minutesToTime(m);
          const start = toIndiaDate(dateKey, time);
          if (!start || start <= now) continue;

          const end = new Date(start.getTime() + service.duration * 60000);
          const result = await isProviderFree(provider, dateKey, start, end);

          if (result.available) {
            if (!byTime.has(time)) {
              byTime.set(time, {
                time,
                label: formatTimeOnly(start),
                providers: [],
              });
            }
            byTime.get(time).providers.push(provider);
          }
        }
      }
    }),
  );

  return [...byTime.values()].sort((a, b) => a.time.localeCompare(b.time));
};

const formatSlots = (slots, showProviders) =>
  slots
    .slice(0, MAX_SLOTS_SHOWN)
    .map((slot) =>
      showProviders
        ? `• ${slot.label} (${slot.providers.map((p) => p.name).join(", ")})`
        : `• ${slot.label}`,
    )
    .join("\n");

// ---------------------------------------------------------------------------
// The booking flow
// ---------------------------------------------------------------------------

/**
 * Looks at what we know so far (service, date, time, provider) and either asks
 * for the next missing piece, or proposes a booking and asks for confirmation.
 */
const advanceBooking = async ({ conversation, services, say, userId }) => {
  const pending = conversation.pendingBooking;

  pending.awaitingConfirmation = false;
  pending.awaitingProvider = false;
  pending.providerOptions = [];
  pending.appointmentDate = null;
  pending.startTime = null;

  const service = services.find((s) => sameId(s._id, pending.service));

  if (!service) {
    pending.service = null;
    return say(
      `Which service would you like to book?\n\n${formatServices(
        services,
      )}\n\nPlease type the service name.`,
    );
  }

  if (pending.dateKey && pending.dateKey < getIndiaDateKey()) {
    pending.dateKey = null;
    return say(
      "That date is in the past. Please choose today or a future date.",
    );
  }

  if (!pending.dateKey) {
    return say(
      `Sure! ${service.name} takes ${service.duration} minutes and costs ₹${service.price}. What date would you like? (for example, tomorrow or 29 November)`,
    );
  }

  const serviceProviders = await getProvidersForService(service._id);

  if (!serviceProviders.length) {
    resetPendingBooking(conversation);
    return say(
      `Sorry, no provider is currently available for ${service.name}. Please try another service.`,
    );
  }

  // Honour a provider the user asked for, if they actually offer this service.
  let candidates = serviceProviders;
  let preferredNote = "";

  if (pending.provider && pending.providerPreferred) {
    const chosen = serviceProviders.find((p) => sameId(p._id, pending.provider));
    if (chosen) {
      candidates = [chosen];
    } else {
      pending.provider = null;
      pending.providerPreferred = false;
      preferredNote = `That provider doesn't offer ${service.name}, so I'll check everyone who does. `;
    }
  }

  const dateLabel = formatDateLabel(pending.dateKey);
  const showProviders = candidates.length > 1;

  // Date known, time missing: show what is free.
  if (!pending.timeKey) {
    const slots = await getSlotsForDay({
      service,
      providers: candidates,
      dateKey: pending.dateKey,
    });

    if (!slots.length) {
      pending.dateKey = null;
      return say(
        `${preferredNote}There are no available times for ${service.name} on ${dateLabel}. Please try another date.`,
      );
    }

    return say(
      `${preferredNote}Available times for ${service.name} on ${dateLabel}:\n\n${formatSlots(
        slots,
        showProviders,
      )}\n\nWhich time would you like?`,
    );
  }

  const start = toIndiaDate(pending.dateKey, pending.timeKey);

  if (!start) {
    pending.timeKey = null;
    return say("I couldn't understand that time. Try '4 PM' or '16:30'.");
  }

  if (start <= new Date()) {
    pending.timeKey = null;
    return say(
      "That time has already passed. Please choose a future time.",
    );
  }

  const end = new Date(start.getTime() + service.duration * 60000);

  if (getIndiaDateKey(end) !== pending.dateKey) {
    pending.timeKey = null;
    return say(
      "That appointment would run past midnight. Please choose an earlier time.",
    );
  }

  // The user must not double-book themselves.
  const ownClash = await Booking.findOne({
    user: userId,
    status: { $in: ACTIVE_STATUSES },
    startTime: { $lt: end },
    endTime: { $gt: start },
  }).populate("service", "name");

  if (ownClash) {
    pending.timeKey = null;
    return say(
      `You already have an appointment (${ownClash.service?.name || "booking"}) at ${formatDateTime(
        ownClash.startTime,
      )} that overlaps with this time. Please choose another time.`,
    );
  }

  const available = [];
  for (const provider of candidates) {
    const result = await isProviderFree(provider, pending.dateKey, start, end);
    if (result.available) available.push(provider);
  }

  if (!available.length) {
    pending.timeKey = null;

    const slots = await getSlotsForDay({
      service,
      providers: candidates,
      dateKey: pending.dateKey,
    });

    const who =
      candidates.length === 1 ? candidates[0].name : "No provider";
    const verb = candidates.length === 1 ? "is not" : "is";

    if (!slots.length) {
      pending.dateKey = null;
      return say(
        `${preferredNote}${who} ${verb} available for ${service.name} at ${formatDateTime(
          start,
        )}, and there are no other free times that day. Please try another date.`,
      );
    }

    return say(
      `${preferredNote}${who} ${verb} available for ${service.name} at ${formatTimeOnly(
        start,
      )} on ${dateLabel}. These times are free:\n\n${formatSlots(
        slots,
        candidates.length > 1,
      )}\n\nWhich time would you like?`,
    );
  }

  // Several providers are free and the user has no preference: ask.
  if (available.length > 1) {
    pending.awaitingProvider = true;
    pending.providerOptions = available.map((p) => p._id);

    return say(
      `${preferredNote}${service.name} on ${formatDateTime(
        start,
      )} is available with:\n\n${available
        .map((p, i) => `${i + 1}. ${p.name}`)
        .join("\n")}\n\nReply with the number or name of the provider, or say "any".`,
    );
  }

  const provider = available[0];

  pending.provider = provider._id;
  pending.appointmentDate = toIndiaDate(pending.dateKey, "00:00");
  pending.startTime = start;
  pending.awaitingConfirmation = true;

  return say(
    `${preferredNote}Please review your appointment request:\n\nService: ${service.name}\nProvider: ${provider.name}\nDate and time: ${formatDateTime(
      start,
    )}\nDuration: ${service.duration} minutes\nPrice: ₹${service.price}\n\nReply yes to confirm, no to cancel, or tell me a different date, time or provider.`,
    {
      pendingConfirmation: true,
      proposedAppointment: {
        serviceName: service.name,
        providerName: provider.name,
        startTime: start.toISOString(),
        duration: service.duration,
        price: service.price,
      },
    },
  );
};

/**
 * Final step after "yes": re-check everything against the database and save.
 */
const confirmPendingBooking = async ({
  conversation,
  userId,
  userMessage,
  res,
}) => {
  const pending = conversation.pendingBooking;
  const say = (text, extra) =>
    replyWithConversation(res, conversation, userMessage, text, extra);

  const fail = (text) => {
    resetPendingBooking(conversation);
    return say(text);
  };

  if (!pending.service || !pending.provider || !pending.startTime) {
    return fail(
      "I can't confirm this booking because some details are missing. Please start a new booking.",
    );
  }

  const [service, provider, assignment] = await Promise.all([
    Service.findOne({ _id: pending.service, isActive: true }),
    Provider.findOne({ _id: pending.provider, isActive: true }),
    ProviderService.findOne({
      provider: pending.provider,
      service: pending.service,
      isActive: true,
    }),
  ]);

  const start = new Date(pending.startTime);

  if (!service || Number.isNaN(start.getTime()) || start <= new Date()) {
    return fail(
      "That service or time is no longer valid. Please start a new booking with a future date and time.",
    );
  }

  if (!provider || !assignment) {
    return fail(
      "That provider is no longer available for this service. Please start again.",
    );
  }

  const end = new Date(start.getTime() + service.duration * 60000);
  const dateKey = getIndiaDateKey(start);
  const appointmentDate = toIndiaDate(dateKey, "00:00");

  const availability = await checkProviderAvailability({
    provider,
    appointmentDate,
    startTime: start,
    endTime: end,
  });

  if (!availability.available) {
    return fail(
      "Sorry, that time was just taken or is no longer available. Please start again and pick another time.",
    );
  }

  const ownClash = await Booking.findOne({
    user: userId,
    status: { $in: ACTIVE_STATUSES },
    startTime: { $lt: end },
    endTime: { $gt: start },
  });

  if (ownClash) {
    return fail(
      "You already have another appointment at that time. Please start again and choose another time.",
    );
  }

  const booking = await Booking.create({
    user: userId,
    service: service._id,
    provider: provider._id,
    appointmentDate,
    startTime: start,
    endTime: end,
    notes: pending.notes || "",
    totalAmount: service.price,
    status: "Pending",
  });

  // Race guard: if two people booked the same provider at the same moment,
  // the earlier booking (lower _id) keeps the slot and this one is undone.
  const earlier = await Booking.findOne({
    _id: { $lt: booking._id },
    provider: provider._id,
    status: { $in: ACTIVE_STATUSES },
    startTime: { $lt: end },
    endTime: { $gt: start },
  }).select("_id");

  if (earlier) {
    await Booking.deleteOne({ _id: booking._id });
    return fail(
      "Sorry, someone else just booked that time. Please start again and pick another time.",
    );
  }

  resetPendingBooking(conversation);
  conversation.awaitingAnotherBooking = true;

  return say(
    `Your appointment request has been saved!\n\nService: ${service.name}\nProvider: ${provider.name}\nDate and time: ${formatDateTime(
      start,
    )}\nDuration: ${service.duration} minutes\nPrice: ₹${
      service.price
    }\nStatus: Pending\n\nYou can view it in My Appointments. Would you like to book another appointment?`,
    {
      bookingCreated: true,
      bookingId: booking._id.toString(),
      pendingConfirmation: false,
    },
  );
};

// ---------------------------------------------------------------------------
// Context for the language model (general questions only)
// ---------------------------------------------------------------------------

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const buildProviderSummaries = async (services) => {
  const [providers, assignments] = await Promise.all([
    loadActiveProviders().lean(),
    ProviderService.find({ isActive: true }).lean(),
  ]);

  const serviceName = new Map(services.map((s) => [String(s._id), s.name]));
  const today = getIndiaDateKey();

  return providers.map((p) => ({
    name: p.name,
    services: assignments
      .filter((a) => sameId(a.provider, p._id))
      .map((a) => serviceName.get(String(a.service)))
      .filter(Boolean),
    weeklyHours: DAY_NAMES.map((day, index) => {
      const entry = (p.weeklySchedule || []).find((d) => d.dayOfWeek === index);
      if (!entry?.isWorkingDay || !entry.workingPeriods?.length) {
        return `${day}: closed`;
      }
      return `${day}: ${entry.workingPeriods
        .map((w) => `${w.startTime}-${w.endTime}`)
        .join(", ")}`;
    }),
    upcomingExceptions: (p.dateExceptions || [])
      .filter((e) => e.date >= today)
      .map((e) =>
        e.isClosed
          ? `${e.date}: closed`
          : `${e.date}: blocked ${(e.blockedPeriods || [])
              .map((b) => `${b.startTime}-${b.endTime}`)
              .join(", ")}`,
      ),
  }));
};

const buildSystemPrompt = (services, providers) => `You are OmniBook, a friendly appointment and service information assistant.
Today is ${formatDateLabel(getIndiaDateKey())} (India time, Asia/Kolkata).

Rules:
- Answer the user's actual question directly and concisely.
- Use only the services and providers listed below. Never invent services, prices, durations, providers, working hours, dates, times, availability or booking status.
- Working hours below are the provider's normal schedule. They do NOT show which times are still free. To see free times, the user must ask for availability for a service on a date; the system checks that for them.
- If the information below does not answer a question, say you don't have it.
- You cannot create, change or cancel appointments. Only the booking system can, and it asks the user to confirm first. Never say a booking was made, confirmed or cancelled.
- If the user wants to book, tell them to name the service and a date and time, for example "Book a haircut tomorrow at 4 PM".
- Do not push the user to book when they are only asking questions.
- Always include the year when you mention a date.

ACTIVE SERVICES:
${JSON.stringify(
  services.map((s) => ({
    name: s.name,
    description: s.description,
    durationMinutes: s.duration,
    priceINR: s.price,
  })),
)}

PROVIDERS:
${JSON.stringify(providers)}`;

const claimsBookingSuccess = (text = "") =>
  /\b(booking|appointment)\b.{0,80}\b(successfully booked|booked successfully|has been booked|is booked|has been confirmed|is confirmed|confirmed successfully|has been cancell?ed)\b/i.test(
    text,
  );

// ---------------------------------------------------------------------------
// Main handler
// ---------------------------------------------------------------------------

export const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body || {};

    if (typeof message !== "string" || !message.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Please provide a message." });
    }

    if (message.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message must be 2000 characters or fewer.",
      });
    }

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Please log in to use the appointment assistant.",
      });
    }

    const userMessage = message.trim();
    const userId = req.user._id;

    let conversation = await Conversation.findOne({
      user: userId,
      isActive: true,
    });

    if (!conversation) {
      conversation = await Conversation.create({
        user: userId,
        messages: [],
        pendingBooking: emptyPendingBooking(),
        pendingCancellation: emptyPendingCancellation(),
      });
    }

    if (!conversation.pendingBooking) resetPendingBooking(conversation);
    if (!conversation.pendingCancellation) resetPendingCancellation(conversation);
    if (typeof conversation.awaitingAnotherBooking !== "boolean") {
      conversation.awaitingAnotherBooking = false;
    }

    // Forget a half-finished flow if the user left it for a while.
    const lastActive = conversation.updatedAt
      ? new Date(conversation.updatedAt).getTime()
      : Date.now();
    if (Date.now() - lastActive > PENDING_TTL_MS) {
      resetPendingBooking(conversation);
      resetPendingCancellation(conversation);
      conversation.awaitingAnotherBooking = false;
    }

    const services = await Service.find({ isActive: true })
      .select("name description duration price")
      .lean();

    if (!services.length) {
      console.warn(
        "AI chat: no active services found (Service.find({ isActive: true }) returned 0 documents).",
      );
    }

    const say = (text, extra) =>
      replyWithConversation(res, conversation, userMessage, text, extra);

    // ---- Greeting ----
    if (isGreeting(userMessage)) {
      resetPendingBooking(conversation);
      resetPendingCancellation(conversation);
      conversation.awaitingAnotherBooking = false;
      return say(
        "Hi! How can I help you today? You can ask about our services, prices, or book an appointment.",
      );
    }

    // ---- "No" while a booking proposal or provider choice is open ----
    {
      const p = conversation.pendingBooking;
      if ((p.awaitingConfirmation || p.awaitingProvider) && isNegative(userMessage)) {
        resetPendingBooking(conversation);
        return say(
          "No problem. Nothing has been booked. Tell me another service, date or time whenever you're ready.",
        );
      }
    }

    // ---- Cancellation: start ----
    if (isCancellationRequest(userMessage)) {
      resetPendingBooking(conversation);
      conversation.awaitingAnotherBooking = false;

      const bookings = await Booking.find({
        user: userId,
        status: { $in: ACTIVE_STATUSES },
        startTime: { $gt: new Date() },
      })
        .populate("service", "name")
        .populate("provider", "name")
        .sort({ startTime: 1 })
        .limit(10);

      if (!bookings.length) {
        resetPendingCancellation(conversation);
        return say(
          "You don't have any upcoming appointments that can be cancelled.",
        );
      }

      conversation.pendingCancellation = {
        booking: null,
        bookingOptions: bookings.map((b) => b._id),
        awaitingSelection: true,
        awaitingConfirmation: false,
      };

      return say(
        `Which appointment would you like to cancel?\n\n${bookings
          .map(formatBookingOption)
          .join("\n")}\n\nReply with the appointment number.`,
      );
    }

    // ---- Cancellation: selection and confirmation ----
    {
      const cancellation = conversation.pendingCancellation;

      if (cancellation.awaitingSelection || cancellation.awaitingConfirmation) {
        if (isNegative(userMessage)) {
          resetPendingCancellation(conversation);
          return say(
            "Cancellation stopped. Your appointment has not been changed.",
          );
        }

        if (cancellation.awaitingConfirmation && isPositive(userMessage)) {
          const booking = await Booking.findOne({
            _id: cancellation.booking,
            user: userId,
            status: { $in: ACTIVE_STATUSES },
            startTime: { $gt: new Date() },
          })
            .populate("service", "name")
            .populate("provider", "name");

          if (!booking) {
            resetPendingCancellation(conversation);
            return say(
              "I couldn't cancel that appointment because its status may have changed. Please check My Appointments.",
            );
          }

          booking.status = "Cancelled";
          await booking.save();
          resetPendingCancellation(conversation);

          return say(
            `Your appointment has been cancelled.\n\nService: ${
              booking.service?.name || "Service"
            }${
              booking.provider?.name ? `\nProvider: ${booking.provider.name}` : ""
            }\nDate and time: ${formatDateTime(booking.startTime)}`,
            { cancellationCompleted: true, bookingId: booking._id.toString() },
          );
        }

        if (cancellation.awaitingSelection && isSimpleNumber(userMessage)) {
          const options = cancellation.bookingOptions || [];
          const index = Number(userMessage) - 1;

          if (index >= options.length) {
            return say(`Please choose a number between 1 and ${options.length}.`);
          }

          const booking = await Booking.findOne({
            _id: options[index],
            user: userId,
            status: { $in: ACTIVE_STATUSES },
            startTime: { $gt: new Date() },
          })
            .populate("service", "name")
            .populate("provider", "name");

          if (!booking) {
            resetPendingCancellation(conversation);
            return say(
              "That appointment can no longer be cancelled. Ask me to cancel again to see your current appointments.",
            );
          }

          conversation.pendingCancellation = {
            booking: booking._id,
            bookingOptions: options,
            awaitingSelection: false,
            awaitingConfirmation: true,
          };

          return say(
            `Please confirm cancellation:\n\nService: ${
              booking.service?.name || "Service"
            }${
              booking.provider?.name ? `\nProvider: ${booking.provider.name}` : ""
            }\nDate and time: ${formatDateTime(
              booking.startTime,
            )}\n\nReply yes to cancel or no to keep the appointment.`,
          );
        }

        return say(
          cancellation.awaitingSelection
            ? "Reply with the appointment number you want to cancel, or type 'no' to stop."
            : "Reply 'yes' to confirm the cancellation or 'no' to keep your appointment.",
        );
      }
    }

    // ---- "Would you like to book another appointment?" ----
    if (conversation.awaitingAnotherBooking) {
      conversation.awaitingAnotherBooking = false;

      if (isNegative(userMessage)) {
        return say("No problem! Thank you for booking with us.");
      }

      if (isPositive(userMessage)) {
        resetPendingBooking(conversation);
        return say(
          `Sure! Which service would you like to book next?\n\n${formatServices(
            services,
          )}\n\nPlease type the service name.`,
        );
      }
      // Anything else is treated as a normal message below.
    }

    // ---- Waiting for a "yes" to save the booking ----
    if (
      conversation.pendingBooking.awaitingConfirmation &&
      isPositive(userMessage)
    ) {
      return confirmPendingBooking({ conversation, userId, userMessage, res });
    }

    // ---- Waiting for the user to pick a provider ----
    if (conversation.pendingBooking.awaitingProvider) {
      const options = conversation.pendingBooking.providerOptions || [];
      let chosenId = null;

      if (isSimpleNumber(userMessage)) {
        const index = Number(userMessage) - 1;
        if (index >= options.length) {
          return say(`Please choose a number between 1 and ${options.length}.`);
        }
        chosenId = options[index];
      } else if (isAnyProvider(userMessage)) {
        chosenId = options[0];
      } else {
        const providers = await loadActiveProviders();
        const named = findProviderFromMessage(
          userMessage,
          providers.filter((p) => options.some((o) => sameId(o, p._id))),
        );
        if (named) chosenId = named._id;
      }

      if (chosenId) {
        const pending = conversation.pendingBooking;
        pending.provider = chosenId;
        pending.providerPreferred = true;
        return advanceBooking({ conversation, services, say, userId });
      }
      // Not a choice: fall through. A new date/time/service is handled below.
    }

    // ---- Misc: refusals and simple lookups ----
    if (isRefusalToBook(userMessage)) {
      resetPendingBooking(conversation);
      return say(
        "Understood. I won't start a booking. You can still ask me about our services.",
      );
    }

    if (isListBookingsRequest(userMessage)) {
      const bookings = await Booking.find({
        user: userId,
        status: { $in: ACTIVE_STATUSES },
        startTime: { $gt: new Date() },
      })
        .populate("service", "name")
        .populate("provider", "name")
        .sort({ startTime: 1 })
        .limit(10);

      return say(
        bookings.length
          ? `Your upcoming appointments:\n\n${bookings
              .map(formatBookingOption)
              .join("\n")}`
          : "You don't have any upcoming appointments.",
      );
    }

    // ---- Work out what the message contains ----
    const mentionedService = findServiceFromMessage(userMessage, services);
    const dt = parseDateTime(userMessage);

    if (dt.dateInvalid) {
      return say(
        "That date doesn't look right. Try '29 November at 4 PM', '29/11/2026 at 10:00 AM' or '2026-11-29 at 14:30'.",
      );
    }

    const hasActiveBooking = Boolean(conversation.pendingBooking.service);
    const bookingWords = isBookingRequest(userMessage);
    const availabilityWords = isAvailabilityRequest(userMessage);

    const providers =
      hasActiveBooking || mentionedService || bookingWords || availabilityWords
        ? await loadActiveProviders()
        : [];
    const mentionedProvider = providers.length
      ? findProviderFromMessage(userMessage, providers)
      : null;

    if (mentionedService) {
      conversation.lastServiceDiscussed = mentionedService._id;
    }

    // Plain questions about a service ("how much is a haircut?").
    if (
      mentionedService &&
      asksAboutService(userMessage) &&
      !bookingWords &&
      !availabilityWords &&
      !dt.dateFound &&
      !dt.timeFound
    ) {
      resetPendingBooking(conversation);
      conversation.pendingBooking.service = mentionedService._id;

      return say(
        `${mentionedService.name}\n\n${
          mentionedService.description || "No additional description is available."
        }\n\nDuration: ${mentionedService.duration} minutes\nPrice: ₹${
          mentionedService.price
        }\n\nWould you like to book this service?`,
      );
    }

    // "yes" after we described a service: start collecting the date.
    const saidYesToBook =
      hasActiveBooking &&
      !conversation.pendingBooking.awaitingConfirmation &&
      isPositive(userMessage);

    const isContinuation =
      hasActiveBooking && (dt.dateFound || dt.timeFound || mentionedProvider);

    const wantsBooking =
      bookingWords ||
      availabilityWords ||
      Boolean(mentionedService) ||
      isContinuation ||
      saidYesToBook;

    // "What services do you offer?" is answered straight from the database.
    if (isServiceListRequest(userMessage) && !mentionedService && !isContinuation) {
      return say(
        services.length
          ? `Here are our services:\n\n${formatServices(
              services,
            )}\n\nTell me which one you'd like to book.`
          : "There are no active services right now. Please check back later.",
      );
    }

    // "Who provides haircuts?" is answered from the database too.
    if (
      isProviderQuestion(userMessage) &&
      !bookingWords &&
      !availabilityWords &&
      !dt.dateFound &&
      !dt.timeFound
    ) {
      const all = await loadActiveProviders();
      const assignments = await ProviderService.find({ isActive: true }).lean();
      const names = new Map(services.map((s) => [String(s._id), s.name]));

      const rows = all
        .map((p) => ({
          name: p.name,
          offered: assignments
            .filter((a) => sameId(a.provider, p._id))
            .map((a) => ({ id: String(a.service), name: names.get(String(a.service)) }))
            .filter((o) => o.name),
        }))
        .filter(
          (r) =>
            !mentionedService ||
            r.offered.some((o) => o.id === String(mentionedService._id)),
        );

      if (rows.length) {
        return say(
          `${
            mentionedService
              ? `Providers for ${mentionedService.name}:`
              : "Our providers:"
          }\n\n${rows
            .map(
              (r) =>
                `• ${r.name}${
                  r.offered.length
                    ? ` — ${r.offered.map((o) => o.name).join(", ")}`
                    : ""
                }`,
            )
            .join("\n")}\n\nYou can say, for example, "Book ${
            mentionedService ? mentionedService.name : "a service"
          } with ${rows[0].name} tomorrow at 4 PM".`,
        );
      }
    }

    if (wantsBooking) {
      conversation.awaitingAnotherBooking = false;

      if (!services.length) {
        resetPendingBooking(conversation);
        return say(
          "There are currently no active services available to book. Please try again later.",
        );
      }

      // Naming a service in a booking request starts a fresh booking.
      if (mentionedService && bookingWords) {
        resetPendingBooking(conversation);
      }

      const pending = conversation.pendingBooking;

      if (
        mentionedService &&
        !sameId(pending.service, mentionedService._id)
      ) {
        pending.service = mentionedService._id;
        pending.provider = null;
        pending.providerPreferred = false;
      }

      if (dt.dateFound) pending.dateKey = dt.dateKey;
      if (dt.timeFound) pending.timeKey = dt.time;

      if (mentionedProvider) {
        pending.provider = mentionedProvider._id;
        pending.providerPreferred = true;
      } else if (dt.dateFound || dt.timeFound) {
        // Moving to another time: a provider chosen automatically earlier may
        // not be free any more. A provider the user asked for is kept.
        if (!pending.providerPreferred) pending.provider = null;
      }

      // No service yet (for example "I want to book an appointment").
      if (!pending.service && !mentionedService) {
        return say(
          `Which service would you like to book?\n\n${formatServices(
            services,
          )}\n\nPlease type the service name.`,
        );
      }

      return advanceBooking({ conversation, services, say, userId });
    }

    // ---- Everything else: let the language model answer ----
    if (!services.length) {
      return say(
        "There are currently no active services available. Please check back later.",
      );
    }

    let aiReply;
    try {
      const providerSummaries = await buildProviderSummaries(services);
      const history = (conversation.messages || []).slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      aiReply = await generateAIResponse([
        { role: "system", content: buildSystemPrompt(services, providerSummaries) },
        ...history,
        { role: "user", content: userMessage },
      ]);
    } catch (error) {
      console.error("Ollama error:", error);
      return say(
        "I'm having trouble answering that right now. You can still book directly, for example: \"Book a haircut tomorrow at 4 PM\".",
        { aiUnavailable: true },
      );
    }

    // The model can never report a booking as done; only the code above can.
    const safeReply = claimsBookingSuccess(aiReply)
      ? "I haven't booked or changed anything. To make an appointment, tell me the service and your preferred date and time. I'll check availability and ask you to confirm before saving it."
      : aiReply ||
        "I couldn't generate a reply. You can ask about our services or book an appointment.";

    return say(safeReply);
  } catch (error) {
    console.error("AI chat error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong with the appointment assistant. Please try again.",
    });
  }
};