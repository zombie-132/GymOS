import mongoose from "mongoose";
import Payment from "../models/Payment.js";

import {
  processPayment,
} from "../services/paymentService.js";

const allowedMethods = [
  "cash",
  "upi",
  "card",
  "bank_transfer",
];

// Record membership payment

export const recordPayment = async (req, res, next) => {
  try {
    const {
      membershipId,
      paymentMethod,
      transactionId = "",
      notes = "",
    } = req.body;

    if (!mongoose.isValidObjectId(membershipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid membership ID",
      });
    }

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    if (
      typeof transactionId !== "string" ||
      transactionId.length > 150
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction reference",
      });
    }

    if (
      paymentMethod !== "cash" &&
      !transactionId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Transaction reference is required",
      });
    }

    if (
      typeof notes !== "string" ||
      notes.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment notes",
      });
    }

    const result = await processPayment({
      gymId: req.gymId,
      userId: req.user._id,
      membershipId,
      paymentMethod,
      transactionId: transactionId.trim(),
      notes: notes.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Payment recorded and receipt generated",
      data: result,
    });

  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// Get payment history

export const getPayments = async (req, res, next) => {
  try {
    const {
      paymentMethod,
      status,
      memberId,
      membershipId,
    } = req.query;

    const filter = {
      gymId: req.gymId,
    };

    if (paymentMethod && paymentMethod !== "all") {
      if (
        ![...allowedMethods, "online"].includes(paymentMethod)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment method filter",
        });
      }

      filter.paymentMethod = paymentMethod;
    }

    if (status && status !== "all") {
      if (
        ![
          "pending",
          "completed",
          "failed",
          "refunded",
        ].includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status",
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

    if (membershipId) {
      if (!mongoose.isValidObjectId(membershipId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid membership ID",
        });
      }

      filter.membershipId = membershipId;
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

    const [payments, total] = await Promise.all([
      Payment.find(filter)

        .populate({
          path: "memberId",
          match: { gymId: req.gymId },
          select: "name phone memberId",
        })

        .populate({
          path: "membershipId",
          match: { gymId: req.gymId },
          select: "planName duration startDate endDate",
        })

        .populate({
          path: "receivedBy",
          match: { gymId: req.gymId },
          select: "name role",
        })

        .sort({ paymentDate: -1 })

        .skip(skip)

        .limit(limit)

        .lean(),

      Payment.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: payments,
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

// Get single payment details

export const getPaymentById = async (
  req,
  res,
  next
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
    }

    const payment = await Payment.findOne({
      _id: req.params.id,
      gymId: req.gymId,
    })

      .populate({
        path: "memberId",
        match: { gymId: req.gymId },
        select: "name phone email memberId",
      })

      .populate({
        path: "membershipId",
        match: { gymId: req.gymId },
        select: "planName duration startDate endDate",
      })

      .populate({
        path: "receivedBy",
        match: { gymId: req.gymId },
        select: "name role",
      })

      .lean();

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: payment,
    });

  } catch (error) {
    next(error);
  }
};