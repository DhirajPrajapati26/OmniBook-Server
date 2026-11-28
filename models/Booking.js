import mongoose from "mongoose";

const { Schema } = mongoose;

const bookingSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    service: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },

    provider: {
      type: Schema.Types.ObjectId,
      ref: "Provider",
      default: null,
    },

    appointmentDate: {
      type: Date,
      required: true,
    },

    startTime: {
      type: Date,
      required: true,
    },

    endTime: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

// Ensure the booking has a positive duration.
bookingSchema.pre("validate", function () {
  if (
    this.startTime instanceof Date &&
    this.endTime instanceof Date &&
    this.endTime <= this.startTime
  ) {
    this.invalidate("endTime", "End time must be after start time.");
  }
});

// Supports provider availability checks and overlap queries.
bookingSchema.index({
  provider: 1,
  appointmentDate: 1,
  status: 1,
  startTime: 1,
  endTime: 1,
});

// Supports retrieving a user's bookings by date.
bookingSchema.index({
  user: 1,
  appointmentDate: -1,
});

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;