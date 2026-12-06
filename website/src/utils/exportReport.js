const escapeCSV = (value) => {
  let text = String(value ?? "");

  // Prevent spreadsheet formula injection
  if (
    typeof value === "string" &&
    /^[\s]*[=+\-@]/.test(text)
  ) {
    text = "'" + text;
  }

  return `"${text.replaceAll('"', '""')}"`;
};

export const exportReport = (report, period) => {
  const { summary } = report;

  const rows = [
    ["GymOS - Business Report"],
    ["From", period.from],
    ["To", period.to],

    [],

    ["BUSINESS SUMMARY"],
    ["Metric", "Value"],
    ["Total Revenue (INR)", summary.totalRevenue],
    ["Total Payments", summary.totalPayments],
    ["Average Payment (INR)", summary.averagePayment],
    ["Membership Sales", summary.membershipSales],
    ["Total Discounts (INR)", summary.totalDiscount],
    ["Total Check-ins", summary.totalCheckIns],
    ["Completed Sessions", summary.completedSessions],
    ["Average Workout Minutes", summary.averageWorkoutMinutes],
    ["Total Enquiries", summary.totalEnquiries],
    ["Converted Enquiries", summary.convertedEnquiries],
    ["Conversion Rate (%)", summary.conversionRate],

    [],

    ["MONTHLY REVENUE"],
    ["Month", "Revenue (INR)", "Payments"],

    ...report.monthlyRevenue.map((item) => [
      item.month,
      item.revenue,
      item.payments,
    ]),

    [],

    ["PAYMENT METHODS"],
    ["Method", "Amount (INR)", "Count"],

    ...report.paymentBreakdown.map((item) => [
      item.method,
      item.amount,
      item.count,
    ]),

    [],

    ["MEMBERSHIP SALES"],
    ["Plan", "Sales", "Value (INR)", "Discount (INR)"],

    ...report.membershipSales.map((item) => [
      item.plan,
      item.sales,
      item.totalValue,
      item.totalDiscount,
    ]),

    [],

    ["ATTENDANCE"],
    ["Date", "Check-ins"],

    ...report.attendanceTrend.map((item) => [
      item.date,
      item.checkIns,
    ]),

    [],

    ["ENQUIRY BREAKDOWN"],
    ["Status", "Count"],

    ...report.enquiryBreakdown.map((item) => [
      item.status,
      item.count,
    ]),
  ];

  const csv = rows
    .map((row) => row.map(escapeCSV).join(","))
    .join("\r\n");

  const blob = new Blob(
    ["\uFEFF", csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download =
    `GymOS-Report-${period.from}-to-${period.to}.csv`;

  document.body.appendChild(link);

  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
};