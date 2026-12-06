import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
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
      default: null,
    },

    checkIn: {
      type: Date,
      default: Date.now,
    },

    checkOut: {
      type: Date,
      default: null,
    },

    method: {
      type: String,
      enum: ["manual", "fingerprint", "qr"],
      default: "manual",
    },

    status: {
      type: String,
      enum: ["present", "denied"],
      default: "present",
    },

    deviceId: {
      type: String,
      default: null,
    },

    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    remarks: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Attendance history index
attendanceSchema.index({
  gymId: 1,
  memberId: 1,
  checkIn: -1,
});

// Prevent duplicate open check-ins
attendanceSchema.index(
  {
    gymId: 1,
    memberId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: "present",
      checkOut: null,
    },
    name: "unique_open_attendance",
  }
);

const Attendance = mongoose.model(
  "Attendance",
  attendanceSchema
);

export default Attendance;