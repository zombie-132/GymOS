import mongoose from "mongoose";

import Notification from "../models/Notification.js";
import Receipt from "../models/Receipt.js";
import Member from "../models/Member.js";

import {
  buildReceiptMessage,
  normalizePhone,
  simulateWhatsAppMessage,
} from "../services/whatsappService.js";

// Get notification history

export const getNotifications = async (
  req,
  res,
  next
) => {
  try {
    const { status } = req.query;

    const filter = {
      gymId: req.gymId,
    };

    const allowedStatuses = [
      "pending",
      "processing",
      "sent",
      "delivered",
      "read",
      "failed",
      "skipped",
    ];

    if (status && status !== "all") {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid notification status",
        });
      }

      filter.status = status;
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

    const [notifications, total] = await Promise.all([
      Notification.find(filter)
        .populate({
          path: "memberId",
          match: { gymId: req.gymId },
          select: "name memberId",
        })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Notification.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      mode: process.env.WHATSAPP_MODE,
      data: notifications,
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

// Preview and simulate WhatsApp notification

export const simulateNotification = async (
  req,
  res,
  next
) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
    }

    const notification = await Notification.findOne({
      _id: req.params.id,
      gymId: req.gymId,
      channel: "whatsapp",
      type: "payment_receipt",
      status: "pending",
    }).lean();

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Pending notification not found",
      });
    }

    const [member, receipt] = await Promise.all([
      Member.findOne({
        _id: notification.memberId,
        gymId: req.gymId,
        isActive: true,
        whatsappConsent: true,
      }).lean(),

      Receipt.findOne({
        _id: notification.receiptId,
        gymId: req.gymId,
        isRevoked: false,
      })
        .select("+publicToken")
        .lean(),
    ]);

    if (!member || !receipt) {
      return res.status(409).json({
        success: false,
        message:
          "Member consent or receipt is unavailable",
      });
    }

    const result = simulateWhatsAppMessage({
      recipient: normalizePhone(member.phone),
      message: buildReceiptMessage(receipt),
    });

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "WhatsApp simulation successful",
      data: result,
    });

  } catch (error) {
    next(error);
  }
};