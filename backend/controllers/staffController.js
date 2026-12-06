import mongoose from "mongoose";
import User from "../models/User.js";

const STAFF_ROLES = ["receptionist", "trainer"];

// Create staff account

export const createStaff = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid name is required",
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
        message: "Password must be at least 8 characters and at most 72 bytes",
      });
    }

    if (!STAFF_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const staff = await User.create({
      gymId: req.gymId,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Staff account created successfully",

      data: {
        _id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        isActive: staff.isActive,
        createdAt: staff.createdAt,
      },
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    next(error);
  }
};

// Get staff directory

export const getStaff = async (req, res, next) => {
  try {
    const { search, role, status } = req.query;

    const filter = {
      gymId: req.gymId,
      role: { $in: STAFF_ROLES },
    };

    if (typeof search === "string" && search.trim()) {
      const safeSearch = search
        .trim()
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const regex = new RegExp(safeSearch, "i");

      filter.$or = [
        { name: regex },
        { email: regex },
      ];
    }

    if (role && role !== "all") {
      if (!STAFF_ROLES.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid staff role",
        });
      }

      filter.role = role;
    }

    if (status && status !== "all") {
      if (!["active", "inactive"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status",
        });
      }

      filter.isActive = status === "active";
    }

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    const [staff, total] = await Promise.all([
      User.find(filter)
        .select("name email role isActive lastLogin createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: staff,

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

// Staff statistics

export const getStaffStats = async (req, res, next) => {
  try {
    const filter = {
      gymId: req.gymId,
      role: { $in: STAFF_ROLES },
    };

    const [
      totalStaff,
      activeStaff,
      receptionists,
      trainers,
    ] = await Promise.all([

      User.countDocuments(filter),

      User.countDocuments({
        ...filter,
        isActive: true,
      }),

      User.countDocuments({
        gymId: req.gymId,
        role: "receptionist",
      }),

      User.countDocuments({
        gymId: req.gymId,
        role: "trainer",
      }),

    ]);

    return res.status(200).json({
      success: true,

      data: {
        totalStaff,
        activeStaff,
        receptionists,
        trainers,
      },
    });

  } catch (error) {
    next(error);
  }
};

// Update staff details

export const updateStaff = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const { name, role } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid staff name",
        });
      }

      updates.name = name.trim();
    }

    if (role !== undefined) {
      if (!STAFF_ROLES.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid staff role",
        });
      }

      updates.role = role;
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({
        success: false,
        message: "No valid updates provided",
      });
    }

    const staff = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        gymId: req.gymId,
        role: { $in: STAFF_ROLES },
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("name email role isActive lastLogin createdAt");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff account not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Staff details updated successfully",
      data: staff,
    });

  } catch (error) {
    next(error);
  }
};

// Activate or deactivate staff account

export const updateStaffStatus = async (
  req,
  res,
  next
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Valid account status is required",
      });
    }

    const staff = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        gymId: req.gymId,
        role: { $in: STAFF_ROLES },
      },
      {
        $set: { isActive },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("name email role isActive");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff account not found",
      });
    }

    return res.status(200).json({
      success: true,

      message: isActive
        ? "Staff account activated"
        : "Staff account deactivated",

      data: staff,
    });

  } catch (error) {
    next(error);
  }
};

// Reset staff password

export const resetStaffPassword = async (
  req,
  res,
  next
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const { password } = req.body;

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters and at most 72 bytes",
      });
    }

    const staff = await User.findOne({
      _id: req.params.id,
      gymId: req.gymId,
      role: { $in: STAFF_ROLES },
    }).select("+password");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff account not found",
      });
    }

    staff.password = password;

    // Existing User model hashes password before save

    await staff.save();

    return res.status(200).json({
      success: true,
      message: "Staff password reset successfully",
    });

  } catch (error) {
    next(error);
  }
};