import mongoose from "mongoose";

import Membership from "../models/Membership.js";
import Member from "../models/Member.js";
import Plan from "../models/Plan.js";

import {
  calculateMembershipDates,
} from "../utils/membershipDates.js";

// Assign membership to a registered member

export const createMembership = async (
  req,
  res,
  next
) => {
  try {
    const {
      memberId,
      planId,
      startDate,
      discount = 0,
    } = req.body;

    // Validate IDs

    if (
      !mongoose.isValidObjectId(memberId) ||
      !mongoose.isValidObjectId(planId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid member or plan ID",
      });
    }

    // Validate discount

    if (
      typeof discount !== "number" ||
      !Number.isFinite(discount) ||
      discount < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount amount",
      });
    }

    // Find active member and active plan

    const [member, plan] = await Promise.all([
      Member.findOne({
        _id: memberId,
        gymId: req.gymId,
        isActive: true,
      }),

      Plan.findOne({
        _id: planId,
        gymId: req.gymId,
        isActive: true,
      }),
    ]);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Active member not found",
      });
    }

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Active membership plan not found",
      });
    }

    // Calculate membership dates

    let dates;

    try {
      dates = calculateMembershipDates(
        startDate,
        plan.duration
      );
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    // Prevent memberships starting in the past

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const todayStart = new Date(
      `${today}T00:00:00+05:30`
    );

    if (dates.startDate < todayStart) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot be in the past",
      });
    }

    // Calculate final price using paise

    const originalPaise = Math.round(
      plan.price * 100
    );

    const discountPaise = Math.round(
      discount * 100
    );

    if (discountPaise >= originalPaise) {
      return res.status(400).json({
        success: false,
        message: "Discount must be less than plan price",
      });
    }

    const finalPrice =
      (originalPaise - discountPaise) / 100;

    // Prevent overlapping memberships

    const overlappingMembership =
      await Membership.findOne({
        gymId: req.gymId,
        memberId: member._id,

        status: {
          $in: [
            "pending",
            "scheduled",
            "active",
            "frozen",
          ],
        },

        startDate: {
          $lte: dates.endDate,
        },

        endDate: {
          $gte: dates.startDate,
        },
      });

    if (overlappingMembership) {
      return res.status(409).json({
        success: false,
        message:
          "Member already has a membership overlapping these dates",
      });
    }

    // Create membership with plan snapshot

    const membership = await Membership.create({
      gymId: req.gymId,

      memberId: member._id,

      planId: plan._id,

      planName: plan.name,

      duration: plan.duration,

      startDate: dates.startDate,

      endDate: dates.endDate,

      originalPrice: originalPaise / 100,

      discount: discountPaise / 100,

      finalPrice,

      features: {
        weightTraining:
          plan.features.weightTraining,

        cardio:
          plan.features.cardio,

        personalTrainer:
          plan.features.personalTrainer,

        dietGuidance:
          plan.features.dietGuidance,
      },

      status: "pending",

      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Membership created. Payment pending.",
      data: membership,
    });

  } catch (error) {
    next(error);
  }
};

// Get all memberships

export const getMemberships = async (
  req,
  res,
  next
) => {
  try {
    const {
      status,
      memberId,
    } = req.query;

    const filter = {
      gymId: req.gymId,
    };

    const validStatuses = [
      "pending",
      "scheduled",
      "active",
      "expired",
      "cancelled",
      "frozen",
    ];

    if (status && status !== "all") {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid membership status",
        });
      }

      filter.status = status;
    }

    if (memberId) {
      if (!mongoose.isValidObjectId(memberId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid member ID",
        });
      }

      filter.memberId = memberId;
    }

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(
        1,
        parseInt(req.query.limit, 10) || 20
      )
    );

    const skip = (page - 1) * limit;

    const [memberships, total] = await Promise.all([
      Membership.find(filter)

        .populate({
          path: "memberId",
          match: { gymId: req.gymId },
          select: "name phone memberId",
        })

        .sort({ createdAt: -1 })

        .skip(skip)

        .limit(limit)

        .lean(),

      Membership.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,

      data: memberships,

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

// Get single membership

export const getMembershipById = async (
  req,
  res,
  next
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid membership ID",
      });
    }

    const membership = await Membership.findOne({
      _id: req.params.id,
      gymId: req.gymId,
    })

      .populate({
        path: "memberId",
        match: { gymId: req.gymId },
        select: "name phone email memberId",
      })

      .lean();

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: "Membership not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: membership,
    });

  } catch (error) {
    next(error);
  }
};

// Assign or remove biometric ID

export const updateBiometricId = async (
  req,
  res,
  next
) => {
  try {
    const { biometricId } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    if (
      biometricId !== null &&
      (
        typeof biometricId !== "string" ||
        !/^[a-zA-Z0-9_-]{1,50}$/.test(
          biometricId.trim()
        )
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid biometric ID",
      });
    }

    const member = await Member.findOneAndUpdate(
      {
        _id: req.params.id,
        gymId: req.gymId,
      },
      {
        $set: {
          biometricId:
            biometricId === null
              ? null
              : biometricId.trim(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    return res.status(200).json({
      success: true,

      message: biometricId === null
        ? "Biometric ID removed successfully"
        : "Biometric ID assigned successfully",

      data: member,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "Biometric ID is already assigned to another member",
      });
    }

    next(error);
  }
};