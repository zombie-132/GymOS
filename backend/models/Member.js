import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    gymId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    memberId: {
      type: String,
      required: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    dateOfBirth: {
      type: Date,
    },

    gender: {
      type: String,
      enum: ["male", "female", "other"],
    },

    address: {
      type: String,
      default: "",
    },

    profilePhoto: {
      type: String,
      default: "",
    },

    joiningDate: {
      type: Date,
      default: Date.now,
    },

    biometricId: {
      type: String,
      trim: true,
      default: null,
    },

    assignedTrainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    whatsappConsent: {
      type: Boolean,
      default: false,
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

// Unique member ID within each gym

memberSchema.index(
  { gymId: 1, memberId: 1 },
  { unique: true }
);

// Unique biometric ID within each gym

memberSchema.index(
  {
    gymId: 1,
    biometricId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      biometricId: {
        $type: "string",
        $gt: "",
      },
    },
    name: "unique_gym_biometric_id",
  }
);

const Member = mongoose.model("Member", memberSchema);

export default Member;