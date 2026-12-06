import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

import Member from "../models/Member.js";
import Membership from "../models/Membership.js";
import Payment from "../models/Payment.js";
import Receipt from "../models/Receipt.js";
import Attendance from "../models/Attendance.js";
import Notification from "../models/Notification.js";
import Enquiry from "../models/Enquiry.js";

// Validate member details
const validateMember = (data) => {
  if (
    typeof data.name !== "string" ||
    !data.name.trim() ||
    data.name.length > 100
  ) {
    return "Valid member name is required";
  }

  if (
    typeof data.phone !== "string" ||
    !/^[6-9]\d{9}$/.test(data.phone.trim())
  ) {
    return "Valid 10-digit mobile number is required";
  }

  if (
    data.email &&
    (
      typeof data.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
    )
  ) {
    return "Invalid email address";
  }

  return null;
};

// Register new member
export const createMember = async (req, res, next) => {
  try {
    const validationError = validateMember(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      name,
      email,
      phone,
      gender,
      dateOfBirth,
      address,
      whatsappConsent,
    } = req.body;

    const memberId =
      "MEM-" + randomBytes(6).toString("hex").toUpperCase();

    const member = await Member.create({
      gymId: req.gymId,
      memberId,
      name: name.trim(),
      email: email || undefined,
      phone: phone.trim(),
      gender: gender || undefined,
      dateOfBirth: dateOfBirth || undefined,
      address: address || "",
      whatsappConsent: whatsappConsent === true,
    });

    return res.status(201).json({
      success: true,
      message: "Member registered successfully",
      data: member,
    });

  } catch (error) {
    next(error);
  }
};

// Get all members
export const getMembers = async (req, res, next) => {
  try {
    const { search, status } = req.query;

    const filter = {
      gymId: req.gymId,
    };

    // Search members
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

    // Filter member status
    if (status === "active") {
      filter.isActive = true;
    }

    if (status === "inactive") {
      filter.isActive = false;
    }

    // Pagination
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    const skip = (page - 1) * limit;

    const [members, total] = await Promise.all([
      Member.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Member.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: members,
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

// Get single member
export const getMemberById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    const member = await Member.findOne({
      _id: req.params.id,
      gymId: req.gymId,
    }).lean();

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: member,
    });

  } catch (error) {
    next(error);
  }
};

// Update member details
export const updateMember = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    const member = await Member.findOne({
      _id: req.params.id,
      gymId: req.gymId,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    const allowedFields = [
      "name",
      "email",
      "phone",
      "gender",
      "dateOfBirth",
      "address",
      "whatsappConsent",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const validationError = validateMember({
      ...member.toObject(),
      ...updates,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    if (
      updates.whatsappConsent !== undefined &&
      typeof updates.whatsappConsent !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid WhatsApp consent value",
      });
    }

    Object.assign(member, updates);

    await member.save();

    return res.status(200).json({
      success: true,
      message: "Member updated successfully",
      data: member,
    });

  } catch (error) {
    next(error);
  }
};

// Activate or deactivate member
export const updateMemberStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Valid status is required",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    const member = await Member.findOneAndUpdate(
      {
        _id: req.params.id,
        gymId: req.gymId,
      },
      {
        $set: { isActive },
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
      message: isActive
        ? "Member activated successfully"
        : "Member deactivated successfully",
      data: member,
    });

  } catch (error) {
    next(error);
  }
};

// Assign or remove biometric ID
export const updateBiometricId = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { biometricId } = req.body;

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    if (
      biometricId !== null &&
      typeof biometricId !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid biometric ID",
      });
    }

    const value = biometricId?.trim() || null;

    if (value && !/^[a-zA-Z0-9_-]{1,50}$/.test(value)) {
      return res.status(400).json({
        success: false,
        message: "Invalid biometric ID format",
      });
    }

    const member = await Member.findOne({
      _id: id,
      gymId: req.gymId,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    // Check duplicate biometric ID
    if (value) {
      const existingMember = await Member.findOne({
        gymId: req.gymId,
        biometricId: value,
        _id: { $ne: member._id },
      });

      if (existingMember) {
        return res.status(409).json({
          success: false,
          message: "Biometric ID is already assigned",
        });
      }
    }

    member.biometricId = value;

    await member.save();

    return res.status(200).json({
      success: true,
      message: value
        ? "Biometric ID assigned successfully"
        : "Biometric ID removed successfully",
      data: {
        _id: member._id,
        biometricId: member.biometricId,
      },
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Biometric ID is already assigned",
      });
    }

    next(error);
  }
};

// Delete member
export const deleteMember = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Only gym owner can delete members
    if (req.user?.role !== "owner") {
      return res.status(403).json({
        success: false,
        message: "Only the gym owner can delete members",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    const member = await Member.findOne({
      _id: id,
      gymId: req.gymId,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    // Protect linked member accounts
    if (member.userId) {
      return res.status(409).json({
        success: false,
        message:
          "Member has a linked login account. Please deactivate instead.",
      });
    }

    // Protect assigned biometric IDs
    if (member.biometricId) {
      return res.status(409).json({
        success: false,
        message:
          "Remove the assigned biometric ID before deleting this member.",
      });
    }

    const filter = {
      gymId: req.gymId,
      memberId: member._id,
    };

    // Check all associated records
    const [
      membership,
      payment,
      receipt,
      attendance,
      notification,
      enquiry,
    ] = await Promise.all([
      Membership.exists(filter),
      Payment.exists(filter),
      Receipt.exists(filter),
      Attendance.exists(filter),
      Notification.exists(filter),

      Enquiry.exists({
        gymId: req.gymId,
        convertedMemberId: member._id,
      }),
    ]);

    if (
      membership ||
      payment ||
      receipt ||
      attendance ||
      notification ||
      enquiry
    ) {
      return res.status(409).json({
        success: false,
        message:
          "Member has existing records. Please deactivate instead.",
      });
    }

    // Delete only unlinked members
    const deletedMember = await Member.findOneAndDelete({
      _id: member._id,
      gymId: req.gymId,
      userId: null,
      biometricId: null,
    });

    if (!deletedMember) {
      return res.status(409).json({
        success: false,
        message: "Member could not be deleted",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Member deleted successfully",
    });

  } catch (error) {
    next(error);
  }
};