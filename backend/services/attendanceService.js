import Member from "../models/Member.js";
import Membership from "../models/Membership.js";
import Attendance from "../models/Attendance.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Verify membership and record attendance

export const recordCheckIn = async ({
  gymId,
  memberId,
  biometricId,
  method,
  recordedBy,
}) => {
  const filter = { gymId };

  if (method === "fingerprint") {
    filter.biometricId = biometricId;
  } else {
    filter._id = memberId;
  }

  const member = await Member.findOne(filter);

  if (!member) {
    throw createError("Member not found", 404);
  }

  if (!member.isActive) {
    throw createError("Member account is inactive", 403);
  }

  const now = new Date();

  // Verify paid membership validity

  const membership = await Membership.findOne({
    gymId,
    memberId: member._id,

    status: {
      $in: ["active", "scheduled"],
    },

    startDate: {
      $lte: now,
    },

    endDate: {
      $gte: now,
    },
  });

  if (!membership) {
    throw createError(
      "Entry denied. No valid paid membership.",
      403
    );
  }

  // Prevent duplicate open attendance sessions

  const existingAttendance = await Attendance.findOne({
    gymId,
    memberId: member._id,
    status: "present",
    checkOut: null,
  });

  if (existingAttendance) {
    throw createError(
      "Member is already checked in",
      409
    );
  }

  // Activate scheduled membership if validity started

  if (membership.status === "scheduled") {
    await Membership.updateOne(
      {
        _id: membership._id,
        gymId,
        status: "scheduled",
      },
      {
        $set: {
          status: "active",
        },
      }
    );
  }

  const attendance = await Attendance.create({
    gymId,
    memberId: member._id,
    membershipId: membership._id,
    checkIn: now,
    method,
    status: "present",
    recordedBy,
    remarks:
      method === "fingerprint"
        ? "Simulated fingerprint check-in"
        : "Manual check-in",
  });

  return {
    attendance,
    member: {
      name: member.name,
      memberId: member.memberId,
    },
    membership: {
      planName: membership.planName,
      endDate: membership.endDate,
    },
  };
};

// Record member exit

export const recordCheckOut = async ({
  gymId,
  memberId,
}) => {
  const attendance = await Attendance.findOneAndUpdate(
    {
      gymId,
      memberId,
      status: "present",
      checkOut: null,
    },
    {
      $set: {
        checkOut: new Date(),
      },
    },
    {
      new: true,
      sort: { checkIn: -1 },
      runValidators: true,
    }
  );

  if (!attendance) {
    throw createError(
      "No open attendance session found",
      404
    );
  }

  const durationMinutes = Math.max(
    0,
    Math.floor(
      (
        attendance.checkOut.getTime() -
        attendance.checkIn.getTime()
      ) / 60000
    )
  );

  return {
    attendance,
    durationMinutes,
  };
};