import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    gymId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    duration: {
      type: Number,
      enum: [1, 3, 6, 12],
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    features: {
      weightTraining: {
        type: Boolean,
        default: true,
      },

      cardio: {
        type: Boolean,
        default: false,
      },

      personalTrainer: {
        type: Boolean,
        default: false,
      },

      dietGuidance: {
        type: Boolean,
        default: false,
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },

  {
    timestamps: true,
  }
);

const Plan = mongoose.model("Plan", planSchema);

export default Plan;