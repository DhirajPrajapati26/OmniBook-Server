// import mongoose from "mongoose";

// const messageSchema = new mongoose.Schema(
//   {
//     role: {
//       type: String,
//       enum: ["user", "assistant"],
//       required: true,
//     },
//     content: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     timestamp: {
//       type: Date,
//       default: Date.now,
//     },
//   },
//   { _id: false },
// );

// const pendingBookingSchema = new mongoose.Schema(
//   {
//     service: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Service",
//       default: null,
//     },
//     provider: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Provider",
//       default: null,
//     },
//     appointmentDate: {
//       type: Date,
//       default: null,
//     },
//     startTime: {
//       type: Date,
//       default: null,
//     },
//     notes: {
//       type: String,
//       default: "",
//       trim: true,
//     },
//     awaitingConfirmation: {
//       type: Boolean,
//       default: false,
//     },
//   },
//   { _id: false },
// );

// const pendingCancellationSchema = new mongoose.Schema(
//   {
//     booking: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Booking",
//       default: null,
//     },
//     bookingOptions: [
//       {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "Booking",
//       },
//     ],
//     awaitingSelection: {
//       type: Boolean,
//       default: false,
//     },
//     awaitingConfirmation: {
//       type: Boolean,
//       default: false,
//     },
//   },
//   { _id: false },
// );

// const conversationSchema = new mongoose.Schema(
//   {
//     user: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },
//     messages: {
//       type: [messageSchema],
//       default: [],
//     },
//     isActive: {
//       type: Boolean,
//       default: true,
//     },
//     awaitingAnotherBooking: {
//       type: Boolean,
//       default: false,
//     },
//     lastServiceDiscussed: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Service",
//       default: null,
//     },
//     pendingBooking: {
//       type: pendingBookingSchema,
//       default: () => ({}),
//     },
//     pendingCancellation: {
//       type: pendingCancellationSchema,
//       default: () => ({}),
//     },
//   },
//   { timestamps: true },
// );

// conversationSchema.index({ user: 1, updatedAt: -1 });

// const Conversation = mongoose.model("Conversation", conversationSchema);

// export default Conversation;

import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const pendingBookingSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      default: null,
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Provider",
      default: null,
    },
    appointmentDate: {
      type: Date,
      default: null,
    },
    startTime: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    // Provider the user asked for by name (or picked from the list).
    providerPreferred: {
      type: Boolean,
      default: false,
    },
    // Several providers are free at the requested time; waiting for a choice.
    awaitingProvider: {
      type: Boolean,
      default: false,
    },
    providerOptions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Provider",
      },
    ],
    // Details collected so far, as India-time strings.
    dateKey: {
      type: String,
      default: null, // YYYY-MM-DD
    },
    timeKey: {
      type: String,
      default: null, // HH:mm
    },
    awaitingConfirmation: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

const pendingCancellationSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      default: null,
    },
    bookingOptions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
      },
    ],
    awaitingSelection: {
      type: Boolean,
      default: false,
    },
    awaitingConfirmation: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

const conversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    messages: {
      type: [messageSchema],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    awaitingAnotherBooking: {
      type: Boolean,
      default: false,
    },
    lastServiceDiscussed: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      default: null,
    },
    pendingBooking: {
      type: pendingBookingSchema,
      default: () => ({}),
    },
    pendingCancellation: {
      type: pendingCancellationSchema,
      default: () => ({}),
    },
  },
  { timestamps: true },
);

conversationSchema.index({ user: 1, updatedAt: -1 });

const Conversation = mongoose.model("Conversation", conversationSchema);

export default Conversation;