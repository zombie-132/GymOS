import { randomBytes } from "node:crypto";

const generateReference = (prefix) => {
  const date = new Date();

  const year = date.getUTCFullYear();

  const random = randomBytes(8)
    .toString("hex")
    .toUpperCase();

  return `${prefix}-${year}-${random}`;
};

export const generateReceiptNumber = () =>
  generateReference("REC");

export const generatePaymentId = () =>
  generateReference("PAY");