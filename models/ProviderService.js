import mongoose from "mongoose";

const { Schema } = mongoose;

const providerServiceSchema = new Schema(
  {
    provider: {
      type: Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
    },
    service: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

// Prevent assigning the same service to the same provider twice.
providerServiceSchema.index(
  { provider: 1, service: 1 },
  { unique: true },
);

const ProviderService = mongoose.model(
  "ProviderService",
  providerServiceSchema,
);

export default ProviderService;