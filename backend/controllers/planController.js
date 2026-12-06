import mongoose from "mongoose";
import Plan from "../models/Plan.js";

const featureKeys = [
  "weightTraining",
  "cardio",
  "personalTrainer",
  "dietGuidance",
];

// Validate plan information

const validatePlan = (data) => {
  if (
    typeof data.name !== "string" ||
    !data.name.trim() ||
    data.name.length > 100
  ) {
    return "Valid plan name is required";
  }

  if (![1, 3, 6, 12].includes(data.duration)) {
    return "Duration must be 1, 3, 6 or 12 months";
  }

  if (
    typeof data.price !== "number" ||
    !Number.isFinite(data.price) ||
    data.price <= 0 ||
    data.price > 1000000
  ) {
    return "Valid plan price is required";
  }

  if (
    data.description !== undefined &&
    (
      typeof data.description !== "string" ||
      data.description.length > 1000
    )
  ) {
    return "Invalid plan description";
  }

  if (
    !data.features ||
    typeof data.features !== "object" ||
    Array.isArray(data.features)
  ) {
    return "Plan features are required";
  }

  for (const key of featureKeys) {
    if (typeof data.features[key] !== "boolean") {
      return "Invalid plan features";
    }
  }

  if (!featureKeys.some((key) => data.features[key])) {
    return "Select at least one facility";
  }

  return null;
};

// Create new membership plan

export const createPlan = async (req, res, next) => {
  try {
    const validationError = validatePlan(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      name,
      duration,
      price,
      description,
      features,
    } = req.body;

    const plan = await Plan.create({
      gymId: req.gymId,
      name: name.trim(),
      duration,
      price,
      description: description?.trim() || "",
      features: {
        weightTraining: features.weightTraining,
        cardio: features.cardio,
        personalTrainer: features.personalTrainer,
        dietGuidance: features.dietGuidance,
      },
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Plan created successfully",
      data: plan,
    });

  } catch (error) {
    next(error);
  }
};

// Get membership plans

export const getPlans = async (req, res, next) => {
  try {
    const { status, duration } = req.query;

    const filter = {
      gymId: req.gymId,
    };

    if (status === "active") {
      filter.isActive = true;
    }

    if (status === "inactive") {
      filter.isActive = false;
    }

    if (duration && duration !== "all") {
      const months = Number(duration);

      if (![1, 3, 6, 12].includes(months)) {
        return res.status(400).json({
          success: false,
          message: "Invalid duration filter",
        });
      }

      filter.duration = months;
    }

    const plans = await Plan.find(filter)
      .sort({ duration: 1, price: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: plans,
      total: plans.length,
    });

  } catch (error) {
    next(error);
  }
};

// Get single membership plan

export const getPlanById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID",
      });
    }

    const plan = await Plan.findOne({
      _id: req.params.id,
      gymId: req.gymId,
    }).lean();

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: plan,
    });

  } catch (error) {
    next(error);
  }
};

// Update membership plan

export const updatePlan = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID",
      });
    }

    const plan = await Plan.findOne({
      _id: req.params.id,
      gymId: req.gymId,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "duration",
      "price",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const currentPlan = plan.toObject();

    const features = {
      ...currentPlan.features,
    };

    if (req.body.features !== undefined) {
      if (
        !req.body.features ||
        typeof req.body.features !== "object" ||
        Array.isArray(req.body.features)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid plan features",
        });
      }

      for (const key of featureKeys) {
        if (req.body.features[key] !== undefined) {
          features[key] = req.body.features[key];
        }
      }
    }

    const updatedData = {
      ...currentPlan,
      ...updates,
      features,
    };

    const validationError = validatePlan(updatedData);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    plan.name = updatedData.name.trim();
    plan.description = updatedData.description?.trim() || "";
    plan.duration = updatedData.duration;
    plan.price = updatedData.price;
    plan.features = features;

    await plan.save();

    return res.status(200).json({
      success: true,
      message: "Plan updated successfully",
      data: plan,
    });

  } catch (error) {
    next(error);
  }
};

// Activate or deactivate plan

export const updatePlanStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID",
      });
    }

    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Valid status is required",
      });
    }

    const plan = await Plan.findOneAndUpdate(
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

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Plan activated successfully"
        : "Plan deactivated successfully",
      data: plan,
    });

  } catch (error) {
    next(error);
  }
};