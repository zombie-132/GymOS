import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import {
  Users,
  UserCheck,
  Wallet,
  Fingerprint,
  CalendarClock,
  UserPlus,
  Receipt,
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { Link } from "react-router-dom";

const stats = [
  {
    title: "Total Members",
    key: "totalMembers",
    icon: Users,
    color: "text-blue-400",
    background: "bg-blue-400/10",
  },
  {
    title: "Active Members",
    key: "activeMembers",
    icon: UserCheck,
    color: "text-lime-400",
    background: "bg-lime-400/10",
  },
  {
    title: "Monthly Revenue",
    key: "monthlyRevenue",
    icon: Wallet,
    color: "text-purple-400",
    background: "bg-purple-400/10",
  },
  {
    title: "Today's Check-ins",
    key: "todayCheckIns",
    icon: Fingerprint,
    color: "text-orange-400",
    background: "bg-orange-400/10",
  },
];

const quickActions = [
  {
    title: "Add Member",
    icon: UserPlus,
    path: "/admin/members",
    roles: ["owner", "receptionist"],
  },
  {
    title: "Record Payment",
    icon: Wallet,
    path: "/admin/payments",
    roles: ["owner", "receptionist"],
  },
  {
    title: "View Receipts",
    icon: Receipt,
    path: "/admin/receipts",
    roles: ["owner", "receptionist"],
  },
  {
    title: "Mark Attendance",
    icon: Fingerprint,
    path: "/admin/attendance",
    roles: ["owner", "receptionist", "trainer"],
  },
];

function Dashboard() {
  const { user } = useAuth();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const canViewRevenue = user?.role === "owner";

  const canViewStats = ["owner", "receptionist"].includes(
    user?.role
  );

  // Fetch dashboard data

  const fetchDashboard = useCallback(async () => {
    if (!canViewStats) {
      setDashboardData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.get("/dashboard/stats");

      setDashboardData(response.data.data);
    } catch (err) {
      setDashboardData(null);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [canViewStats]);

   useEffect(() => {
  const timer = setTimeout(() => {
    fetchDashboard();
  }, 0);

  return () => clearTimeout(timer);
}, [fetchDashboard, user?.id]);

  // Greeting

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
      ? "Good afternoon"
      : "Good evening";

  // Role-based quick actions

  const visibleActions = quickActions.filter(
    (action) => action.roles.includes(user?.role)
  );

  // Role-based statistics

  const visibleStats = stats.filter((stat) => {
    if (stat.key === "monthlyRevenue") {
      return canViewRevenue;
    }

    return canViewStats;
  });

  // Format statistic values

  const getStatValue = (key) => {
    if (loading) return "...";

    const value = dashboardData?.[key];

    if (value == null) return "—";

    if (key === "monthlyRevenue") {
      return `₹${value.toLocaleString("en-IN")}`;
    }

    return value;
  };

  const recentPayments =
    dashboardData?.recentPayments || [];

  const expiringMemberships =
    dashboardData?.expiringMemberships || [];

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  return (
    <div className="space-y-8">

      {/* Welcome Section */}

      <div className="flex flex-wrap items-center
      justify-between gap-5">

        <div>
          <p className="text-lime-400 text-xs tracking-widest">
            OVERVIEW
          </p>

          <h1 className="text-3xl md:text-4xl font-bold mt-3">
            {greeting}, {user?.name}.
          </h1>

          <p className="text-neutral-400 mt-3">
            Here's what's happening in your workspace.
          </p>
        </div>

        {canViewStats && (
          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="flex items-center gap-2
            bg-neutral-900 border border-white/10
            px-4 py-3 rounded-lg text-sm
            hover:border-lime-400 transition
            cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />

            Refresh
          </button>
        )}

      </div>

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3
          bg-red-500/10 border border-red-500/20
          text-red-400 rounded-xl p-4"
        >
          <AlertCircle size={21} />

          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Statistics */}

      {visibleStats.length > 0 && (
        <div className="grid sm:grid-cols-2
        xl:grid-cols-4 gap-5">

          {visibleStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.key}
                className="bg-neutral-900 border
                border-white/10 rounded-xl p-6
                hover:border-white/20 transition"
              >

                <div
                  className={`w-12 h-12 rounded-lg
                  flex items-center justify-center
                  ${stat.background}`}
                >
                  <Icon
                    size={24}
                    className={stat.color}
                  />
                </div>

                <p className="text-neutral-400 text-sm mt-5">
                  {stat.title}
                </p>

                <h2 className="text-3xl font-bold mt-2">
                  {getStatValue(stat.key)}
                </h2>

                <p
                  className={`text-xs mt-3 ${
                    error
                      ? "text-red-400"
                      : "text-neutral-500"
                  }`}
                >
                  {loading
                    ? "Loading..."
                    : error
                    ? "Data unavailable"
                    : "Live database statistics"}
                </p>

              </div>
            );
          })}

        </div>
      )}

      {/* Quick Actions */}

      {visibleActions.length > 0 && (
        <div>

          <h2 className="text-xl font-semibold mb-5">
            Quick Actions
          </h2>

          <div className="grid sm:grid-cols-2
          xl:grid-cols-4 gap-4">

            {visibleActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  to={action.path}
                  className="flex items-center gap-3
                  bg-neutral-900 border border-white/10
                  hover:border-lime-400/50
                  rounded-xl p-5 transition"
                >

                  <Icon
                    className="text-lime-400 shrink-0"
                    size={22}
                  />

                  <span className="font-medium text-sm">
                    {action.title}
                  </span>

                  <ArrowUpRight
                    size={16}
                    className="ml-auto text-neutral-500"
                  />

                </Link>
              );
            })}

          </div>

        </div>
      )}

      {/* Revenue Overview */}

      {canViewRevenue && (
        <div className="bg-neutral-900 border
        border-white/10 rounded-xl p-6">

          <h2 className="text-xl font-semibold">
            Revenue Overview
          </h2>

          <p className="text-neutral-500 text-sm mt-2">
            Revenue from completed payments this month
          </p>

          <div className="py-10">

            <p className="text-neutral-400 text-sm">
              This Month
            </p>

            <h3 className="text-4xl font-bold
            text-lime-400 mt-3">
              {getStatValue("monthlyRevenue")}
            </h3>

          </div>

          <p className="text-neutral-500 text-xs">
            Historical revenue charts will be added
            with the reports module.
          </p>

        </div>
      )}

      {/* Recent Activity */}

      {canViewStats && (
        <div className="grid lg:grid-cols-2 gap-6">

          {/* Recent Payments */}

          {canViewRevenue && (
            <div className="bg-neutral-900 border
            border-white/10 rounded-xl p-6">

              <div className="flex items-center
              justify-between mb-6">

                <h2 className="text-lg font-semibold">
                  Recent Payments
                </h2>

                <Link
                  to="/admin/payments"
                  className="text-lime-400 text-sm"
                >
                  View all
                </Link>

              </div>

              {loading ? (
                <p className="py-12 text-center text-neutral-500">
                  Loading payments...
                </p>
              ) : error ? (
                <p className="py-12 text-center text-red-400">
                  Unable to load payments.
                </p>
              ) : recentPayments.length === 0 ? (
                <div className="py-12 text-center
                text-neutral-500">

                  <Wallet
                    size={32}
                    className="mx-auto mb-4"
                  />

                  <p className="text-sm">
                    No payments recorded yet.
                  </p>

                </div>
              ) : (
                <div className="divide-y divide-white/10">

                  {recentPayments.map((payment) => (
                    <div
                      key={payment._id}
                      className="flex items-center
                      justify-between gap-3 py-4"
                    >

                      <div>
                        <p className="font-medium">
                          {payment.memberId?.name}
                        </p>

                        <p className="text-neutral-500 text-xs mt-1">
                          {formatDate(payment.paymentDate)}
                          {" · "}
                          {payment.paymentMethod?.toUpperCase()}
                        </p>
                      </div>

                      <p className="text-lime-400 font-semibold">
                        ₹{payment.amount.toLocaleString("en-IN")}
                      </p>

                    </div>
                  ))}

                </div>
              )}

            </div>
          )}

          {/* Expiring Memberships */}

          <div className="bg-neutral-900 border
          border-white/10 rounded-xl p-6">

            <div className="flex items-center
            justify-between mb-6">

              <h2 className="text-lg font-semibold">
                Expiring Memberships
              </h2>

              <CalendarClock
                className="text-lime-400"
                size={22}
              />

            </div>

            {loading ? (
              <p className="py-12 text-center text-neutral-500">
                Loading memberships...
              </p>
            ) : error ? (
              <p className="py-12 text-center text-red-400">
                Unable to load memberships.
              </p>
            ) : expiringMemberships.length === 0 ? (
              <div className="py-12 text-center
              text-neutral-500">

                <CalendarClock
                  size={32}
                  className="mx-auto mb-4"
                />

                <p className="text-sm">
                  No memberships expiring in the next 7 days.
                </p>

              </div>
            ) : (
              <div className="divide-y divide-white/10">

                {expiringMemberships.map((membership) => (
                  <div
                    key={membership._id}
                    className="flex items-center
                    justify-between gap-3 py-4"
                  >

                    <div>
                      <p className="font-medium">
                        {membership.memberId?.name}
                      </p>

                      <p className="text-neutral-500 text-xs mt-1">
                        {membership.planName}
                      </p>
                    </div>

                    <p className="text-orange-400 text-sm">
                      {formatDate(membership.endDate)}
                    </p>

                  </div>
                ))}

              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}

export default Dashboard;