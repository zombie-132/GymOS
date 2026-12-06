import Payment from "../models/Payment.js";
import Membership from "../models/Membership.js";
import Attendance from "../models/Attendance.js";
import Enquiry from "../models/Enquiry.js";

const TIMEZONE = "Asia/Kolkata";

// Reporting date range

const getDateRange = (query) => {
  const now = new Date();

  const today = new Date(
    now.getTime() + 330 * 60000
  ).toISOString().slice(0, 10);

  const defaultStart = new Date(
    `${today.slice(0, 7)}-01T00:00:00Z`
  );

  defaultStart.setUTCMonth(
    defaultStart.getUTCMonth() - 5
  );

  const from =
    query.from ||
    defaultStart.toISOString().slice(0, 10);

  const to = query.to || today;

  const isValidDate = (value) => {
    if (
      typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
      return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  };

  if (
    !isValidDate(from) ||
    !isValidDate(to) ||
    from > to
  ) {
    throw new Error("Invalid reporting date range");
  }

  const start = new Date(
    `${from}T00:00:00+05:30`
  );

  const end = new Date(
    new Date(`${to}T00:00:00+05:30`).getTime() +
    24 * 60 * 60 * 1000
  );

  if (
    end.getTime() - start.getTime() >
    366 * 24 * 60 * 60 * 1000
  ) {
    throw new Error(
      "Maximum reporting period is 366 days"
    );
  }

  return { start, end, from, to };
};

// Get business analytics

export const getReports = async (req, res, next) => {
  try {
    let range;

    try {
      range = getDateRange(req.query);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    const { start, end, from, to } = range;

    const gymId = req.gymId;

    const dateFilter = {
      $gte: start,
      $lt: end,
    };

    const paymentFilter = {
      gymId,
      status: "completed",
      paymentDate: dateFilter,
    };

    const attendanceFilter = {
      gymId,
      status: "present",
      checkIn: dateFilter,
    };

    const [
      revenueSummary,
      monthlyRevenue,
      paymentBreakdown,
      paidMembershipIds,
      attendanceTrend,
      attendanceSummary,
      enquirySummary,
    ] = await Promise.all([

      // Total revenue

      Payment.aggregate([
        { $match: paymentFilter },

        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$amount" },
            totalPayments: { $sum: 1 },
            averagePayment: { $avg: "$amount" },
          },
        },
      ]),

      // Monthly revenue graph

      Payment.aggregate([
        { $match: paymentFilter },

        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$paymentDate",
                timezone: TIMEZONE,
              },
            },

            revenue: { $sum: "$amount" },
            payments: { $sum: 1 },
          },
        },

        { $sort: { _id: 1 } },

        {
          $project: {
            _id: 0,
            month: "$_id",
            revenue: 1,
            payments: 1,
          },
        },
      ]),

      // Payment method breakdown

      Payment.aggregate([
        { $match: paymentFilter },

        {
          $group: {
            _id: "$paymentMethod",
            amount: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },

        { $sort: { amount: -1 } },

        {
          $project: {
            _id: 0,
            method: "$_id",
            amount: 1,
            count: 1,
          },
        },
      ]),

      // Paid memberships during reporting period

      Payment.distinct(
        "membershipId",
        paymentFilter
      ),

      // Daily attendance trend

      Attendance.aggregate([
        { $match: attendanceFilter },

        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$checkIn",
                timezone: TIMEZONE,
              },
            },

            checkIns: { $sum: 1 },
          },
        },

        { $sort: { _id: 1 } },

        {
          $project: {
            _id: 0,
            date: "$_id",
            checkIns: 1,
          },
        },
      ]),

      // Attendance and workout duration

      Attendance.aggregate([
        { $match: attendanceFilter },

        {
          $group: {
            _id: null,

            totalCheckIns: { $sum: 1 },

            completedSessions: {
              $sum: {
                $cond: [
                  { $ne: ["$checkOut", null] },
                  1,
                  0,
                ],
              },
            },

            averageWorkoutMinutes: {
              $avg: {
                $cond: [
                  { $ne: ["$checkOut", null] },

                  {
                    $max: [
                      0,
                      {
                        $divide: [
                          {
                            $subtract: [
                              "$checkOut",
                              "$checkIn",
                            ],
                          },
                          60000,
                        ],
                      },
                    ],
                  },

                  null,
                ],
              },
            },
          },
        },
      ]),

      // Enquiry conversion analytics

      Enquiry.aggregate([
        {
          $match: {
            gymId,
            createdAt: dateFilter,
          },
        },

        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    // Membership package sales

    const membershipSales = await Membership.aggregate([
      {
        $match: {
          gymId,

          _id: {
            $in: paidMembershipIds,
          },
        },
      },

      {
        $group: {
          _id: "$planName",

          sales: { $sum: 1 },

          totalValue: {
            $sum: "$finalPrice",
          },

          totalDiscount: {
            $sum: "$discount",
          },
        },
      },

      { $sort: { sales: -1 } },

      {
        $project: {
          _id: 0,
          plan: "$_id",
          sales: 1,
          totalValue: 1,
          totalDiscount: 1,
        },
      },
    ]);

    // Revenue and attendance summaries

    const revenue = revenueSummary[0] || {};
    const attendance = attendanceSummary[0] || {};

    const totalRevenue = revenue.totalRevenue || 0;

    const totalDiscount = membershipSales.reduce(
      (sum, item) => sum + item.totalDiscount,
      0
    );

    const totalEnquiries = enquirySummary.reduce(
      (sum, item) => sum + item.count,
      0
    );

    const convertedEnquiries =
      enquirySummary.find(
        (item) => item._id === "converted"
      )?.count || 0;

    const conversionRate = totalEnquiries
      ? Number(
          (
            convertedEnquiries /
            totalEnquiries *
            100
          ).toFixed(1)
        )
      : 0;

    // Include months without revenue

    const monthMap = new Map(
      monthlyRevenue.map(
        (item) => [item.month, item]
      )
    );

    const completeMonthlyRevenue = [];

    const cursor = new Date(
      `${from.slice(0, 7)}-01T00:00:00Z`
    );

    const lastMonth = to.slice(0, 7);

    while (
      cursor.toISOString().slice(0, 7) <= lastMonth
    ) {
      const month =
        cursor.toISOString().slice(0, 7);

      completeMonthlyRevenue.push(
        monthMap.get(month) || {
          month,
          revenue: 0,
          payments: 0,
        }
      );

      cursor.setUTCMonth(
        cursor.getUTCMonth() + 1
      );
    }

    // Include days without attendance

    const attendanceMap = new Map(
      attendanceTrend.map(
        (item) => [item.date, item.checkIns]
      )
    );

    const completeAttendanceTrend = [];

    const day = new Date(
      `${from}T00:00:00Z`
    );

    while (
      day.toISOString().slice(0, 10) <= to
    ) {
      const date =
        day.toISOString().slice(0, 10);

      completeAttendanceTrend.push({
        date,
        checkIns: attendanceMap.get(date) || 0,
      });

      day.setUTCDate(day.getUTCDate() + 1);
    }

    return res.status(200).json({
      success: true,

      period: {
        from,
        to,
      },

      data: {
        summary: {
          totalRevenue,

          totalPayments:
            revenue.totalPayments || 0,

          averagePayment:
            Number(
              (revenue.averagePayment || 0)
                .toFixed(2)
            ),

          membershipSales:
            paidMembershipIds.length,

          totalDiscount,

          totalCheckIns:
            attendance.totalCheckIns || 0,

          completedSessions:
            attendance.completedSessions || 0,

          averageWorkoutMinutes:
            Math.round(
              attendance.averageWorkoutMinutes || 0
            ),

          totalEnquiries,
          convertedEnquiries,
          conversionRate,
        },

        monthlyRevenue: completeMonthlyRevenue,

        paymentBreakdown,

        membershipSales,

        attendanceTrend: completeAttendanceTrend,

        enquiryBreakdown: enquirySummary.map(
          (item) => ({
            status: item._id,
            count: item.count,
          })
        ),
      },
    });

  } catch (error) {
    next(error);
  }
};