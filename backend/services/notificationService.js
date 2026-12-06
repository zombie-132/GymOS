import Notification from "../models/Notification.js";

import {
  normalizePhone,
} from "./whatsappService.js";

export const queueReceiptNotification = async ({
  gymId,
  member,
  receipt,
  session,
}) => {
  // Respect member's WhatsApp consent

  if (member.whatsappConsent !== true) {
    return null;
  }

  let recipient;

  try {
    recipient = normalizePhone(member.phone);
  } catch {
    receipt.whatsappStatus = "failed";
    await receipt.save({ session });
    return null;
  }

  const [notification] = await Notification.create(
    [
      {
        gymId,
        memberId: member._id,

        type: "payment_receipt",
        channel: "whatsapp",

        title: "Membership Payment Receipt",

        message:
          `Payment receipt for ${receipt.memberName}.`,

        recipient,
        receiptId: receipt._id,

        status: "pending",

        scheduledAt: new Date(),

        retryCount: 0,
      },
    ],
    { session }
  );

  return notification;
};