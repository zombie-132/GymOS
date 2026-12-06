import { jsPDF } from "jspdf";

// Load original gym logo

const loadLogo = () => {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = reject;

    image.src = "/optimum-logo.png";
  });
};

export const downloadReceipt = async (receipt) => {
  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "Asia/Kolkata",
        })
      : "-";

  const formatMoney = (amount) =>
    `INR ${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // Header

  doc.setFillColor(20, 20, 20);
  doc.rect(0, 0, pageWidth, 65, "F");

  // Original gym logo

  try {
    const logo = await loadLogo();

    doc.addImage(
      logo,
      "PNG",
      pageWidth / 2 - 12,
      5,
      24,
      24
    );

  } catch (error) {
    console.warn("Gym logo could not be loaded.", error);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");

  const gymName = doc.splitTextToSize(
    receipt.gymName || "Optimum Health Gym",
    180
  );

  doc.text(
    gymName,
    pageWidth / 2,
    39,
    { align: "center" }
  );

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");

  doc.text(
    "MEMBERSHIP PAYMENT RECEIPT",
    pageWidth / 2,
    58,
    { align: "center" }
  );

  // Payment status

  doc.setTextColor(22, 130, 65);
  doc.setFontSize(12);

  doc.text(
    "PAYMENT RECEIVED",
    pageWidth / 2,
    78,
    { align: "center" }
  );

  doc.setFontSize(25);
  doc.setFont("helvetica", "bold");

  doc.text(
    formatMoney(receipt.amountPaid),
    pageWidth / 2,
    91,
    { align: "center" }
  );

  // Receipt information

  const details = [
    ["Receipt Number", receipt.receiptNumber],
    ["Member Name", receipt.memberName],
    ["Membership Plan", receipt.planName],
    ["Payment Date", formatDate(receipt.issuedAt)],
    ["Valid From", formatDate(receipt.startDate)],
    ["Valid Until", formatDate(receipt.endDate)],
    [
      "Payment Method",
      String(receipt.paymentMethod || "")
        .replaceAll("_", " ")
        .toUpperCase(),
    ],
  ];

  let y = 108;

  const ensureSpace = (height) => {
    if (y + height > pageHeight - 15) {
      doc.addPage();
      y = 20;
    }
  };

  doc.setFontSize(10);

  details.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold");

    const lines = doc.splitTextToSize(
      String(value || "-"),
      105
    );

    const rowHeight = Math.max(
      10,
      lines.length * 5 + 5
    );

    ensureSpace(rowHeight);

    doc.setTextColor(100, 100, 100);
    doc.setFont("helvetica", "normal");

    doc.text(label, 20, y);

    doc.setTextColor(25, 25, 25);
    doc.setFont("helvetica", "bold");

    doc.text(lines, pageWidth - 20, y, {
      align: "right",
    });

    y += rowHeight;
  });

  // Financial summary

  ensureSpace(84);

  doc.setDrawColor(210, 210, 210);
  doc.line(20, y, pageWidth - 20, y);

  y += 10;

  const amounts = [
    ["Package Cost", receipt.packageCost],
    ["Discount", -Number(receipt.discount || 0)],
    ["Tax", receipt.tax || 0],
  ];

  amounts.forEach(([label, amount]) => {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(70, 70, 70);

    doc.text(label, 20, y);

    doc.text(
      formatMoney(amount),
      pageWidth - 20,
      y,
      { align: "right" }
    );

    y += 9;
  });

  // Total paid

  doc.setFillColor(235, 248, 225);

  doc.roundedRect(
    15,
    y,
    pageWidth - 30,
    18,
    3,
    3,
    "F"
  );

  doc.setTextColor(22, 100, 45);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");

  doc.text("Total Paid", 22, y + 11);

  doc.text(
    formatMoney(receipt.amountPaid),
    pageWidth - 22,
    y + 11,
    { align: "right" }
  );

  y += 29;

  // Footer

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);

  doc.text(
    "Thank you for choosing us!",
    pageWidth / 2,
    y,
    { align: "center" }
  );

  doc.setFontSize(8);

  doc.text(
    "Computer-generated receipt | Powered by GymOS",
    pageWidth / 2,
    y + 8,
    { align: "center" }
  );

  // Download PDF

  const filename = String(
    receipt.receiptNumber || "GymOS-Receipt"
  ).replace(/[^a-zA-Z0-9_-]/g, "_");

  doc.save(`${filename}.pdf`);
};