import mongoose from "mongoose";
import Member from "../models/Member.js";

import Attendance from "../models/Attendance.js";

import {
  recordCheckIn,
  recordCheckOut,
} from "../services/attendanceService.js";

const handleError = (error, res, next) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Member is already checked in",
    });
  }

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  next(error);
};

// Manual member check-in

export const checkIn = async (req, res, next) => {
  try {
    const { memberId } = req.body;

    if (!mongoose.isValidObjectId(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    const result = await recordCheckIn({
      gymId: req.gymId,
      memberId,
      method: "manual",
      recordedBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Check-in successful",
      data: result,
    });

  } catch (error) {
    handleError(error, res, next);
  }
};

// Member check-out

export const checkOut = async (req, res, next) => {
  try {
    const { memberId } = req.body;

    if (!mongoose.isValidObjectId(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    const result = await recordCheckOut({
      gymId: req.gymId,
      memberId,
    });

    return res.status(200).json({
      success: true,
      message: "Check-out successful",
      data: result,
    });

  } catch (error) {
    handleError(error, res, next);
  }
};

// Simulate fingerprint scan

export const simulateFingerprint = async (
  req,
  res,
  next
) => {
  try {
    if (process.env.BIOMETRIC_MODE !== "simulation") {
      return res.status(403).json({
        success: false,
        message: "Biometric simulation is disabled",
      });
    }

    const { biometricId } = req.body;

    if (
      typeof biometricId !== "string" ||
      !biometricId.trim() ||
      biometricId.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid biometric ID is required",
      });
    }

    const result = await recordCheckIn({
      gymId: req.gymId,
      biometricId: biometricId.trim(),
      method: "fingerprint",
      recordedBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      simulated: true,
      message: "Simulated fingerprint check-in successful",
      data: result,
    });

  } catch (error) {
    handleError(error, res, next);
  }
};

// Attendance history

export const getAttendance = async (req, res, next) => {
  try {
    const {
      date,
      memberId,
      method,
      status,
      inside,
    } = req.query;

    const filter = {
      gymId: req.gymId,
    };

    if (memberId) {
      if (!mongoose.isValidObjectId(memberId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid member ID",
        });
      }

      filter.memberId = memberId;
    }

    if (date) {
      if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid attendance date",
        });
      }

      const parsedDate = new Date(`${date}T00:00:00Z`);

      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid attendance date",
        });
      }

      const start = new Date(
        `${date}T00:00:00+05:30`
      );

      const end = new Date(
        start.getTime() + 24 * 60 * 60 * 1000
      );

      filter.checkIn = {
        $gte: start,
        $lt: end,
      };
    }

    if (method && method !== "all") {
      if (!["manual", "fingerprint", "qr"].includes(method)) {
        return res.status(400).json({
          success: false,
          message: "Invalid attendance method",
        });
      }

      filter.method = method;
    }

    if (status && status !== "all") {
      if (!["present", "denied"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid attendance status",
        });
      }

      filter.status = status;
    }

    if (inside === "true") {
      filter.status = "present";
      filter.checkOut = null;
    }

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    const [records, total] = await Promise.all([
      Attendance.find(filter)

        .populate({
          path: "memberId",
          match: { gymId: req.gymId },
          select: "name memberId phone biometricId",
        })

        .populate({
          path: "membershipId",
          match: { gymId: req.gymId },
          select: "planName endDate",
        })

        .populate({
          path: "recordedBy",
          match: { gymId: req.gymId },
          select: "name role",
        })

        .sort({ checkIn: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Attendance.countDocuments(filter),
    ]);

    const data = records.map((record) => ({
      ...record,

      durationMinutes: record.checkOut
        ? Math.max(
            0,
            Math.floor(
              (
                new Date(record.checkOut) -
                new Date(record.checkIn)
              ) / 60000
            )
          )
        : null,
    }));

    return res.status(200).json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    next(error);
  }
};

// Attendance statistics

export const getAttendanceStats = async (
  req,
  res,
  next
) => {
  try {
    const now = new Date();

    const istOffset = 330 * 60 * 1000;

    const todayString = new Date(
      now.getTime() + istOffset
    ).toISOString().slice(0, 10);

    const todayStart = new Date(
      `${todayString}T00:00:00+05:30`
    );

    const tomorrowStart = new Date(
      todayStart.getTime() + 24 * 60 * 60 * 1000
    );

    const todayFilter = {
      $gte: todayStart,
      $lt: tomorrowStart,
    };

    const [
      todayCheckIns,
      currentlyInside,
      todayCheckOuts,
    ] = await Promise.all([

      Attendance.countDocuments({
        gymId: req.gymId,
        status: "present",
        checkIn: todayFilter,
      }),

      Attendance.countDocuments({
        gymId: req.gymId,
        status: "present",
        checkOut: null,
      }),

      Attendance.countDocuments({
        gymId: req.gymId,
        status: "present",
        checkOut: todayFilter,
      }),

    ]);

    return res.status(200).json({
      success: true,
      mode: process.env.BIOMETRIC_MODE,
      data: {
        todayCheckIns,
        currentlyInside,
        todayCheckOuts,
      },
    });

  } catch (error) {
    next(error);
  }
};

export const getAttendanceMembers = async (
  req,
  res,
  next
) => {
  try {
    const filter = {
      gymId: req.gymId,
      isActive: true,
    };

    const { search } = req.query;

    if (typeof search === "string" && search.trim()) {
      const safeSearch = search
        .trim()
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const regex = new RegExp(safeSearch, "i");

      filter.$or = [
        { name: regex },
        { phone: regex },
        { memberId: regex },
      ];
    }

    const members = await Member.find(filter)
      .select("name memberId phone")
      .sort({ name: 1 })
      .limit(20)
      .lean();

    return res.status(200).json({
      success: true,
      data: members,
    });

  } catch (error) {
    next(error);
  }
};