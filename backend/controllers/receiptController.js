import mongoose from "mongoose";
import Receipt from "../models/Receipt.js";

// Get all receipts

export const getReceipts = async (req, res, next) => {
  try {
    const { search, whatsappStatus } = req.query;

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
        { receiptNumber: regex },
        { memberName: regex },
        { planName: regex },
      ];
    }

    if (whatsappStatus && whatsappStatus !== "all") {
      const allowedStatuses = [
        "pending",
        "sent",
        "delivered",
        "read",
        "failed",
        "skipped",
      ];

      if (!allowedStatuses.includes(whatsappStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid WhatsApp status",
        });
      }

      filter.whatsappStatus = whatsappStatus;
    }

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    const skip = (page - 1) * limit;

    const [receipts, total] = await Promise.all([
      Receipt.find(filter)
        .select("-publicToken -whatsappMessageId")
        .sort({ issuedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Receipt.countDocuments(filter),
    ]);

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

// Get receipt details for admin

export const getReceiptById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid receipt ID",
      });
    }

    const receipt = await Receipt.findOne({
      _id: req.params.id,
      gymId: req.gymId,
    })
      .select("+publicToken")
      .lean();

    if (!receipt) {
      return res.status(404).json({
        success: false,
        message: "Receipt not found",
      });
    }

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      data: receipt,
    });

  } catch (error) {
    next(error);
  }
};

// Get public receipt using secure token

export const getPublicReceipt = async (req, res, next) => {
  try {
    const { token } = req.params;

    res.set({
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
    });

    if (!/^[a-f0-9]{64}$/.test(token)) {
      return res.status(404).json({
        success: false,
        message: "Receipt unavailable",
      });
    }

    const receipt = await Receipt.findOne({
      publicToken: token,
      isRevoked: false,
    })
      .select(
        "receiptNumber gymName memberName planName " +
        "startDate endDate packageCost discount tax " +
        "amountPaid paymentMethod issuedAt -_id"
      )
      .lean();

    if (!receipt) {
      return res.status(404).json({
        success: false,
        message: "Receipt unavailable",
      });
    }

    return res.status(200).json({
      success: true,
      data: receipt,
    });

  } catch (error) {
    next(error);
  }
};

// Revoke public receipt access

export const revokeReceipt = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid receipt ID",
      });
    }

    const receipt = await Receipt.findOneAndUpdate(
      {
        _id: req.params.id,
        gymId: req.gymId,
      },
      {
        $set: {
          isRevoked: true,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-publicToken");

    if (!receipt) {
      return res.status(404).json({
        success: false,
        message: "Receipt not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Public receipt access revoked",
      data: receipt,
    });

  } catch (error) {
    next(error);
  }
};