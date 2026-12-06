import mongoose from "mongoose";

import Gym from "../models/Gym.js";
import Member from "../models/Member.js";
import Membership from "../models/Membership.js";
import Payment from "../models/Payment.js";
import Receipt from "../models/Receipt.js";
import {
  queueReceiptNotification,
} from "./notificationService.js";

import {
  generateReceiptNumber,
  generatePaymentId,
} from "../utils/generateReceiptNumber.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const processPayment = async ({
  gymId,
  userId,
  membershipId,
  paymentMethod,
  transactionId,
  notes,
}) => {
  const session = await mongoose.startSession();

  let result;

  try {
    await session.withTransaction(async () => {

      // Fetch pending membership

      const membership = await Membership.findOne({
        _id: membershipId,
        gymId,
      }).session(session);

      if (!membership) {
        throw createError("Membership not found", 404);
      }

      if (membership.status !== "pending") {
        throw createError(
          "Membership is not awaiting payment",
          409
        );
      }

      const now = new Date();

      if (membership.endDate < now) {
        throw createError(
          "Membership validity has already ended"
        );
      }

      // Fetch member and gym information

      const member = await Member.findOne({
        _id: membership.memberId,
        gymId,
        isActive: true,
      }).session(session);

      if (!member) {
        throw createError(
          "Active member not found",
          404
        );
      }

      const gym = await Gym.findOne({
        _id: gymId,
        isActive: true,
      }).session(session);

      if (!gym) {
        throw createError("Gym not found", 404);
      }

      // Prevent duplicate completed payments

      const existingPayment = await Payment.findOne({
        gymId,
        membershipId: membership._id,
        status: "completed",
      }).session(session);

      if (existingPayment) {
        throw createError(
          "Payment has already been recorded",
          409
        );
      }

      // Amount is calculated by the backend

      const amount = membership.finalPrice;

      if (!Number.isFinite(amount) || amount <= 0) {
        throw createError("Invalid payable amount");
      }

      // Decide membership status

      const membershipStatus =
        membership.startDate > now
          ? "scheduled"
          : "active";

      // Atomically claim pending membership

      const updatedMembership =
        await Membership.findOneAndUpdate(
          {
            _id: membership._id,
            gymId,
            status: "pending",
          },
          {
            $set: {
              status: membershipStatus,
            },
          },
          {
            new: true,
            runValidators: true,
            session,
          }
        );

      if (!updatedMembership) {
        throw createError(
          "Membership payment has already been processed",
          409
        );
      }

      // Create payment record

      const [payment] = await Payment.create(
        [
          {
            gymId,
            memberId: member._id,
            membershipId: membership._id,
            paymentId: generatePaymentId(),
            amount,
            paymentMethod,
            transactionId: transactionId || undefined,
            paymentDate: now,
            status: "completed",
            receivedBy: userId,
            notes: notes || "",
          },
        ],
        { session }
      );

      // Generate receipt

      const [receipt] = await Receipt.create(
        [
          {
            gymId,
            memberId: member._id,
            membershipId: membership._id,
            paymentId: payment._id,

            receiptNumber: generateReceiptNumber(),

            gymName: gym.name,
            memberName: member.name,
            planName: membership.planName,

            startDate: membership.startDate,
            endDate: membership.endDate,

            packageCost: membership.originalPrice,
            discount: membership.discount,
            tax: 0,
            amountPaid: amount,

            paymentMethod,
            issuedAt: now,

            whatsappStatus:
              member.whatsappConsent === true
                ? "pending"
                : "skipped",
          },
        ],
        { session }
      );

      const notification = await queueReceiptNotification({
  gymId,
  member,
  receipt,
  session,
});

result = {
  payment,
  receipt,
  membership: updatedMembership,
  notificationId: notification?._id || null,
};
    });

    return result;

  } finally {
    await session.endSession();
  }
};