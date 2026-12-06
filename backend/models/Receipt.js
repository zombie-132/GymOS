import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

const receiptSchema = new mongoose.Schema(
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

    membershipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Membership",
      required: true,
    },

    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      required: true,
      unique: true,
    },

    receiptNumber: {
      type: String,
      required: true,
    },

    publicToken: {
      type: String,
      unique: true,
      default: () => randomBytes(32).toString("hex"),
    },

    gymName: {
      type: String,
      required: true,
    },

    memberName: {
      type: String,
      required: true,
    },

    planName: {
      type: String,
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

    packageCost: {
      type: Number,
      required: true,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    tax: {
      type: Number,
      default: 0,
      min: 0,
    },

    amountPaid: {
      type: Number,
      required: true,
      min: 0,
    },

    paymentMethod: {
      type: String,
      required: true,
      enum: [
        "cash",
        "upi",
        "card",
        "bank_transfer",
        "online",
      ],
    },

    issuedAt: {
      type: Date,
      default: Date.now,
    },

    isRevoked: {
      type: Boolean,
      default: false,
    },

    whatsappStatus: {
      type: String,
      enum: [
        "pending",
        "sent",
        "delivered",
        "read",
        "failed",
        "skipped",
      ],
      default: "pending",
    },

    whatsappMessageId: {
      type: String,
      default: "",
    },

    whatsappSentAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

receiptSchema.index(
  { gymId: 1, receiptNumber: 1 },
  { unique: true }
);

const Receipt = mongoose.model(
  "Receipt",
  receiptSchema
);

export default Receipt;