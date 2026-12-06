import mongoose from "mongoose";

const membershipSchema = new mongoose.Schema(
  {
    gymId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
      index: true,
    },

    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      index: true,
    },

    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
    },

    planName: {
      type: String,
      required: true,
    },

    duration: {
      type: Number,
      enum: [1, 3, 6, 12],
      required: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    originalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    finalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    features: {
      weightTraining: Boolean,
      cardio: Boolean,
      personalTrainer: Boolean,
      dietGuidance: Boolean,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "scheduled",
        "active",
        "expired",
        "cancelled",
        "frozen",
      ],
      default: "pending",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

membershipSchema.index({
  gymId: 1,
  memberId: 1,
  endDate: 1,
});

const Membership = mongoose.model(
  "Membership",
  membershipSchema
);

export default Membership;