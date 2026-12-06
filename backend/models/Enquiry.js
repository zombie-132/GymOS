import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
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
      maxlength: 100,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },

    fitnessGoal: {
      type: String,
      default: "",
    },

    interestedPlan: {
      type: String,
      default: "",
    },

    duration: {
      type: Number,
      enum: [1, 3, 6, 12, null],
      default: null,
    },

    message: {
      type: String,
      default: "",
    },

    source: {
      type: String,
      enum: ["website", "walk_in", "phone", "whatsapp", "referral"],
      default: "website",
    },

    status: {
      type: String,
      enum: [
        "new",
        "contacted",
        "interested",
        "converted",
        "not_interested",
      ],
      default: "new",
    },

    followUpDate: {
      type: Date,
      default: null,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    notes: {
      type: String,
      default: "",
    },

    convertedMemberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      default: null,
    },

    convertedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

enquirySchema.index({
  gymId: 1,
  status: 1,
  createdAt: -1,
});

enquirySchema.index({
  gymId: 1,
  followUpDate: 1,
});

const Enquiry = mongoose.model(
  "Enquiry",
  enquirySchema
);

export default Enquiry;