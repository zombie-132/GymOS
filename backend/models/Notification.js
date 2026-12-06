import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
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
    },

    type: {
      type: String,
      enum: [
        "payment_receipt",
        "membership_activation",
        "membership_expiry",
        "membership_renewal",
        "payment_reminder",
        "announcement",
      ],
      required: true,
    },

    channel: {
      type: String,
      enum: ["whatsapp", "email", "web_push"],
      default: "whatsapp",
    },

    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    recipient: {
      type: String,
      required: true,
    },

    receiptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Receipt",
      default: null,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "processing",
        "sent",
        "delivered",
        "read",
        "failed",
        "skipped",
      ],
      default: "pending",
    },

    scheduledAt: {
      type: Date,
      default: Date.now,
    },

    sentAt: {
      type: Date,
      default: null,
    },

    providerMessageId: {
      type: String,
      default: "",
    },

    retryCount: {
      type: Number,
      default: 0,
    },

    errorMessage: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({
  status: 1,
  scheduledAt: 1,
});

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);

export default Notification;