import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

import Enquiry from "../models/Enquiry.js";
import Gym from "../models/Gym.js";
import Member from "../models/Member.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const handleError = (error, res, next) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Duplicate record detected",
    });
  }

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Invalid enquiry details",
    });
  }

  next(error);
};

// Validate enquiry information

const validateEnquiry = (body = {}) => {
  const {
    name,
    phone,
    email,
    fitnessGoal,
    interestedPlan,
    duration,
    message,
  } = body || {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 100
  ) {
    throw createError("Valid name is required");
  }

  if (
    typeof phone !== "string" ||
    !/^[6-9]\d{9}$/.test(phone.trim())
  ) {
    throw createError("Valid mobile number is required");
  }

  const data = {
    name: name.trim(),
    phone: phone.trim(),
  };

  if (email != null && email !== "") {
    if (
      typeof email !== "string" ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      throw createError("Invalid email address");
    }

    data.email = email.trim().toLowerCase();
  }

  const optionalFields = {
    fitnessGoal,
    interestedPlan,
    message,
  };

  for (const [key, value] of Object.entries(optionalFields)) {
    if (value == null || value === "") continue;

    if (
      typeof value !== "string" ||
      value.length > 1000
    ) {
      throw createError(`Invalid ${key}`);
    }

    data[key] = value.trim();
  }

  if (duration != null && duration !== "") {
    if (
      !["string", "number"].includes(typeof duration) ||
      ![1, 3, 6, 12].includes(Number(duration))
    ) {
      throw createError("Invalid membership duration");
    }

    data.duration = Number(duration);
  }

  return data;
};

// Public website enquiry

export const createPublicEnquiry = async (
  req,
  res,
  next
) => {
  try {
    const data = validateEnquiry(req.body);

    const slug = process.env.PUBLIC_GYM_SLUG;

    if (!slug) {
      throw createError(
        "Enquiry service is unavailable",
        503
      );
    }

    const gym = await Gym.findOne({
      slug,
      isActive: true,
    });

    if (!gym) {
      throw createError(
        "Enquiry service is unavailable",
        503
      );
    }

    await Enquiry.create({
      ...data,
      gymId: gym._id,
      source: "website",
      status: "new",
    });

    return res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully",
    });

  } catch (error) {
    handleError(error, res, next);
  }
};

// Manual enquiry registration

export const createEnquiry = async (
  req,
  res,
  next
) => {
  try {
    const data = validateEnquiry(req.body);

    const source = req.body.source || "walk_in";

    if (
      !["walk_in", "phone", "whatsapp", "referral"]
        .includes(source)
    ) {
      throw createError("Invalid enquiry source");
    }

    const enquiry = await Enquiry.create({
      ...data,
      gymId: req.gymId,
      source,
      status: "new",
      assignedTo: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Enquiry registered successfully",
      data: enquiry,
    });

  } catch (error) {
    handleError(error, res, next);
  }
};

// Get all enquiries

export const getEnquiries = async (
  req,
  res,
  next
) => {
  try {
    const { search, status, source } = req.query;

    const filter = {
      gymId: req.gymId,
    };

    if (typeof search === "string" && search.trim()) {
      const safeSearch = search
        .trim()
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const regex = new RegExp(safeSearch, "i");

      filter.$or = [
        { name: regex },
        { phone: regex },
        { email: regex },
      ];
    }

    if (status && status !== "all") {
      const allowedStatuses =
        Enquiry.schema.path("status").enumValues;

      if (!allowedStatuses.includes(status)) {
        throw createError("Invalid enquiry status");
      }

      filter.status = status;
    }

    if (source && source !== "all") {
      const allowedSources =
        Enquiry.schema.path("source").enumValues;

      if (!allowedSources.includes(source)) {
        throw createError("Invalid enquiry source");
      }

      filter.source = source;
    }

    if (req.query.followUp === "due") {
      filter.status = {
        $in: ["new", "contacted", "interested"],
      };

      filter.followUpDate = {
        $ne: null,
        $lte: new Date(),
      };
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

    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter)
        .populate({
          path: "assignedTo",
          match: { gymId: req.gymId },
          select: "name role",
        })
        .populate({
          path: "convertedMemberId",
          match: { gymId: req.gymId },
          select: "name memberId",
        })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Enquiry.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: enquiries,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    handleError(error, res, next);
  }
};

// Enquiry dashboard statistics

export const getEnquiryStats = async (
  req,
  res,
  next
) => {
  try {
    const [
      totalEnquiries,
      newEnquiries,
      convertedEnquiries,
      pendingFollowUps,
    ] = await Promise.all([

      Enquiry.countDocuments({
        gymId: req.gymId,
      }),

      Enquiry.countDocuments({
        gymId: req.gymId,
        status: "new",
      }),

      Enquiry.countDocuments({
        gymId: req.gymId,
        status: "converted",
      }),

      Enquiry.countDocuments({
        gymId: req.gymId,
        status: {
          $in: ["new", "contacted", "interested"],
        },
        followUpDate: {
          $ne: null,
          $lte: new Date(),
        },
      }),

    ]);

    const conversionRate = totalEnquiries
      ? Number(
          (
            convertedEnquiries /
            totalEnquiries *
            100
          ).toFixed(1)
        )
      : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalEnquiries,
        newEnquiries,
        convertedEnquiries,
        pendingFollowUps,
        conversionRate,
      },
    });

  } catch (error) {
    handleError(error, res, next);
  }
};

// Update enquiry details

export const updateEnquiry = async (
  req,
  res,
  next
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw createError("Invalid enquiry ID");
    }

    const {
      status,
      notes,
      followUpDate,
    } = req.body;

    const updates = {};

    if (status !== undefined) {
      const allowedStatuses = [
        "new",
        "contacted",
        "interested",
        "not_interested",
      ];

      if (!allowedStatuses.includes(status)) {
        throw createError("Invalid enquiry status");
      }

      updates.status = status;
    }

    if (notes !== undefined) {
      if (
        typeof notes !== "string" ||
        notes.length > 2000
      ) {
        throw createError("Invalid notes");
      }

      updates.notes = notes.trim();
    }

    if (followUpDate !== undefined) {
      if (followUpDate === null) {
        updates.followUpDate = null;

      } else {
        if (typeof followUpDate !== "string") {
          throw createError("Invalid follow-up date");
        }

        const date = new Date(followUpDate);

        if (Number.isNaN(date.getTime())) {
          throw createError("Invalid follow-up date");
        }

        updates.followUpDate = date;
      }
    }

    if (updates.status === "not_interested") {
      updates.followUpDate = null;
    }

    if (!Object.keys(updates).length) {
      throw createError("No valid updates provided");
    }

    const enquiry = await Enquiry.findOneAndUpdate(
      {
        _id: req.params.id,
        gymId: req.gymId,
        status: { $ne: "converted" },
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!enquiry) {
      throw createError(
        "Enquiry not found or already converted",
        404
      );
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry updated successfully",
      data: enquiry,
    });

  } catch (error) {
    handleError(error, res, next);
  }
};

// Convert enquiry into registered member

export const convertEnquiry = async (
  req,
  res,
  next
) => {
  let session;
  let result;

  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw createError("Invalid enquiry ID");
    }

    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      const enquiry = await Enquiry.findOne({
        _id: req.params.id,
        gymId: req.gymId,
      }).session(session);

      if (!enquiry) {
        throw createError("Enquiry not found", 404);
      }

      if (enquiry.status === "converted") {
        throw createError("Enquiry already converted", 409);
      }

      if (enquiry.status === "not_interested") {
        throw createError(
          "Update the enquiry status before conversion",
          409
        );
      }

      const existingMember = await Member.findOne({
        gymId: req.gymId,
        phone: enquiry.phone,
      }).session(session);

      if (existingMember) {
        throw createError(
          "A member with this phone number already exists",
          409
        );
      }

      const updatedEnquiry =
        await Enquiry.findOneAndUpdate(
          {
            _id: enquiry._id,
            gymId: req.gymId,
            status: {
              $in: ["new", "contacted", "interested"],
            },
          },
          {
            $set: {
              status: "converted",
              convertedAt: new Date(),
              followUpDate: null,
            },
          },
          {
            new: true,
            session,
            runValidators: true,
          }
        );

      if (!updatedEnquiry) {
        throw createError(
          "Enquiry cannot be converted",
          409
        );
      }

      const memberId =
        `MEM-${randomBytes(6)
          .toString("hex")
          .toUpperCase()}`;

      const memberData = {
        gymId: req.gymId,
        memberId,
        name: enquiry.name,
        phone: enquiry.phone,
        joiningDate: new Date(),
        whatsappConsent: false,
        isActive: true,
      };

      if (enquiry.email) {
        memberData.email = enquiry.email;
      }

      const [member] = await Member.create(
        [memberData],
        { session }
      );

      updatedEnquiry.convertedMemberId = member._id;

      await updatedEnquiry.save({ session });

      result = {
        member,
        enquiry: updatedEnquiry,
      };
    });

    return res.status(201).json({
      success: true,
      message: "Enquiry converted into member successfully",
      data: result,
    });

  } catch (error) {
    handleError(error, res, next);

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};