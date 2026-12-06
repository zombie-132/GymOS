import mongoose from "mongoose";
import User from "../models/User.js";
import Member from "../models/Member.js";
import Membership from "../models/Membership.js";
import Attendance from "../models/Attendance.js";
import Receipt from "../models/Receipt.js";

// Enable member login

export const enableMemberAccount = async (req, res, next) => {
  let session;

  try {
    const { email, password } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    if (
      typeof email !== "string" ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email is required",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid password length",
      });
    }

    session = await mongoose.startSession();

    let account;

    await session.withTransaction(async () => {
      const member = await Member.findOne({
        _id: req.params.id,
        gymId: req.gymId,
        isActive: true,
      }).session(session);

      if (!member) {
        const error = new Error("Active member not found");
        error.statusCode = 404;
        throw error;
      }

      if (member.userId) {
        const error = new Error("Member account already exists");
        error.statusCode = 409;
        throw error;
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
      }).session(session);

      if (existingUser) {
        const error = new Error("Email is already registered");
        error.statusCode = 409;
        throw error;
      }

      const [user] = await User.create(
        [
          {
            gymId: req.gymId,
            name: member.name,
            email: normalizedEmail,
            password,
            role: "member",
            isActive: true,
          },
        ],
        { session }
      );

      member.userId = user._id;
      member.email = normalizedEmail;

      await member.save({ session });

      account = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
    });

    return res.status(201).json({
      success: true,
      message: "Member portal account created successfully",
      data: account,
    });

  } catch (error) {
    if (error.code === 11000 || error.statusCode) {
      return res.status(error.statusCode || 409).json({
        success: false,
        message: error.code === 11000
          ? "Email already registered"
          : error.message,
      });
    }

    next(error);

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// Find member linked to logged-in user

const findCurrentMember = async (req) => {
  return Member.findOne({
    gymId: req.gymId,
    userId: req.user._id,
    isActive: true,
  }).lean();
};

// Member dashboard

export const getMemberDashboard = async (req, res, next) => {
  try {
    const member = await findCurrentMember(req);

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "Active member profile not found",
      });
    }

    const now = new Date();

    const filter = {
      gymId: req.gymId,
      memberId: member._id,
    };

    const [
      membership,
      upcomingMembership,
      totalCheckIns,
      recentAttendance,
      recentReceipts,
    ] = await Promise.all([

      Membership.findOne({
        ...filter,
        status: {
          $in: ["active", "scheduled"],
        },
        startDate: { $lte: now },
        endDate: { $gte: now },
      })
        .sort({ endDate: -1 })
        .lean(),

      Membership.findOne({
        ...filter,
        status: {
          $in: ["active", "scheduled"],
        },
        startDate: { $gt: now },
      })
        .sort({ startDate: 1 })
        .lean(),

      Attendance.countDocuments({
        ...filter,
        status: "present",
      }),

      Attendance.find({
        ...filter,
        status: "present",
      })
        .select("checkIn checkOut method")
        .sort({ checkIn: -1 })
        .limit(5)
        .lean(),

      Receipt.find(filter)
        .select(
          "receiptNumber planName amountPaid paymentMethod issuedAt"
        )
        .sort({ issuedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const remainingDays = membership
      ? Math.max(
          0,
          Math.ceil(
            (new Date(membership.endDate) - now) /
            86400000
          )
        )
      : 0;

    return res.status(200).json({
      success: true,
      data: {
        member: {
          name: member.name,
          memberId: member.memberId,
          email: member.email,
          phone: member.phone,
          joiningDate: member.joiningDate,
          profilePhoto: member.profilePhoto,
        },

        membership,
        upcomingMembership,
        remainingDays,
        totalCheckIns,
        recentAttendance,
        recentReceipts,
      },
    });

  } catch (error) {
    next(error);
  }
};

// Member attendance history

export const getMemberAttendance = async (req, res, next) => {
  try {
    const member = await findCurrentMember(req);

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "Active member profile not found",
      });
    }

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = 20;

    const filter = {
      gymId: req.gymId,
      memberId: member._id,
      status: "present",
    };

    const [records, total] = await Promise.all([
      Attendance.find(filter)
        .select("checkIn checkOut method")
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

// Member membership history

export const getMemberMemberships = async (req, res, next) => {
  try {
    const member = await findCurrentMember(req);

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "Active member profile not found",
      });
    }

    const memberships = await Membership.find({
      gymId: req.gymId,
      memberId: member._id,
    })
      .select(
        "planName duration startDate endDate finalPrice features status"
      )
      .sort({ startDate: -1 })
      .limit(100)
      .lean();

    const now = new Date();

    const data = memberships.map((membership) => ({
      ...membership,

      displayStatus:
        ["active", "scheduled"].includes(membership.status)
          ? new Date(membership.endDate) < now
            ? "expired"
            : new Date(membership.startDate) > now
              ? "scheduled"
              : "active"
          : membership.status,
    }));

    return res.status(200).json({
      success: true,
      data,
    });

  } catch (error) {
    next(error);
  }
};

// Member receipt history

export const getMemberReceipts = async (req, res, next) => {
  try {
    const member = await findCurrentMember(req);

    if (!member) {
      return res.status(403).json({
        success: false,
        message: "Active member profile not found",
      });
    }

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = 20;

    const filter = {
      gymId: req.gymId,
      memberId: member._id,
    };

    const [receipts, total] = await Promise.all([
      Receipt.find(filter)
        .select(
          "receiptNumber gymName memberName planName startDate endDate packageCost discount tax amountPaid paymentMethod issuedAt"
        )
        .sort({ issuedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Receipt.countDocuments(filter),
    ]);

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      data: receipts,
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