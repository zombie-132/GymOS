const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

const formatPrice = (amount) =>
  Number(amount).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

export const normalizePhone = (phone) => {
  const number = String(phone || "")
    .replace(/\D/g, "");

  if (/^[6-9]\d{9}$/.test(number)) {
    return `91${number}`;
  }

  if (/^91[6-9]\d{9}$/.test(number)) {
    return number;
  }

  throw new Error("Invalid WhatsApp phone number");
};

export const buildReceiptMessage = (receipt) => {
  const websiteUrl = (
    process.env.PUBLIC_WEBSITE_URL ||
    "http://localhost:5173"
  ).replace(/\/$/, "");

  if (receipt.isRevoked || !receipt.publicToken) {
    throw new Error("Receipt link is unavailable");
  }

  const receiptUrl =
    `${websiteUrl}/receipt/${receipt.publicToken}`;

  return [
    `Hello ${receipt.memberName},`,
    "",
    `Thank you for your payment to ${receipt.gymName}.`,
    "",
    "*Payment Details*",
    `Receipt: ${receipt.receiptNumber}`,
    `Package: ${receipt.planName}`,
    `Amount Paid: ${formatPrice(receipt.amountPaid)}`,
    `Payment Mode: ${receipt.paymentMethod
      .replaceAll("_", " ")
      .toUpperCase()}`,
    `Valid From: ${formatDate(receipt.startDate)}`,
    `Valid Until: ${formatDate(receipt.endDate)}`,
    "",
    "View and download your digital receipt:",
    receiptUrl,
    "",
    "Thank you for choosing us!",
  ].join("\n");
};

export const simulateWhatsAppMessage = ({
  recipient,
  message,
}) => {
  if (process.env.WHATSAPP_MODE !== "simulation") {
    throw new Error(
      "WhatsApp production provider is not configured"
    );
  }

  return {
    success: true,
    simulated: true,
    recipient: normalizePhone(recipient),
    message,
    simulatedAt: new Date(),
  };
};