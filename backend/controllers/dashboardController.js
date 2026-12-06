import Member from "../models/Member.js";
import Membership from "../models/Membership.js";
import Payment from "../models/Payment.js";
import Attendance from "../models/Attendance.js";

export const getDashboardStats = async (req, res, next) => {
  try {
    const gymId = req.gymId;

    if (!gymId) {
      return res.status(403).json({
        success: false,
        message: "Gym association required",
      });
    }

    const now = new Date();

    // Calculate date boundaries in Indian Standard Time
    const offset = 330 * 60 * 1000;
    const istNow = new Date(now.getTime() + offset);

    const today = new Date(
      Date.UTC(
        istNow.getUTCFullYear(),
        istNow.getUTCMonth(),
        istNow.getUTCDate()
      ) - offset
    );

    const tomorrow = new Date(
      today.getTime() + 24 * 60 * 60 * 1000
    );

    const monthStart = new Date(
      Date.UTC(
        istNow.getUTCFullYear(),
        istNow.getUTCMonth(),
        1
      ) - offset
    );

    const nextSevenDays = new Date(
      now.getTime() + 7 * 24 * 60 * 60 * 1000
    );

    // Fetch dashboard statistics
    const [
      totalMembers,
      activeMemberIds,
      todayCheckIns,
      expiringMemberships,
    ] = await Promise.all([

      Member.countDocuments({ gymId }),

      Membership.distinct("memberId", {
        gymId,
        status: { $in: ["active", "scheduled"] },
        startDate: { $lte: now },
        endDate: { $gte: now },
      }),

      Attendance.countDocuments({
        gymId,
        checkIn: {
          $gte: today,
          $lt: tomorrow,
        },
        status: "present",
      }),

      Membership.find({
        gymId,
        status: { $in: ["active", "scheduled"] },
        startDate: { $lte: now },
        endDate: {
          $gte: now,
          $lte: nextSevenDays,
        },
      })
        .populate({
          path: "memberId",
          match: { gymId },
          select: "name memberId",
        })
        .select("memberId planName endDate")
        .sort({ endDate: 1 })
        .limit(10)
        .lean(),

    ]);

    const data = {
      totalMembers,
      activeMembers: activeMemberIds.length,
      todayCheckIns,
      expiringMemberships: expiringMemberships.filter(
        (item) => item.memberId
      ),
    };

    // Revenue is restricted to the gym owner
    if (req.user.role === "owner") {

      const [revenue, recentPayments] = await Promise.all([

        Payment.aggregate([
          {
            $match: {
              gymId,
              status: "completed",
              paymentDate: {
                $gte: monthStart,
                $lte: now,
              },
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
            },
          },
        ]),

        Payment.find({
          gymId,
          status: "completed",
        })
          .populate({
            path: "memberId",
            match: { gymId },
            select: "name memberId",
          })
          .select(
            "memberId amount paymentMethod paymentDate"
          )
          .sort({ paymentDate: -1 })
          .limit(5)
          .lean(),

      ]);

      data.monthlyRevenue = revenue[0]?.total || 0;

      data.recentPayments = recentPayments.filter(
        (item) => item.memberId
      );
    }

    return res.status(200).json({
      success: true,
      data,
    });

  } catch (error) {
    next(error);
  }
};