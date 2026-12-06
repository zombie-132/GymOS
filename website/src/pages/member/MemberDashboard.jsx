import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Fingerprint,
  Receipt,
  CalendarDays,
  CheckCircle,
  Clock,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "—";

const formatTime = (date) =>
  date
    ? new Date(date).toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      })
    : "—";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const panelClass =
  "bg-neutral-900 border border-white/10 rounded-2xl p-5";

function MemberDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(
          "/member-portal/dashboard",
          {
            signal: controller.signal,
          }
        );

        if (!controller.signal.aborted) {
          setData(response.data.data);
        }

      } catch (err) {
        if (controller.signal.aborted) return;

        setData(null);

        setError(
          err.response?.data?.message ||
          "Unable to load your dashboard."
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => controller.abort();

  }, [refresh]);

  if (loading) {
    return (
      <div className="py-24 text-center">

        <RefreshCw
          size={35}
          className="animate-spin text-lime-400 mx-auto mb-4"
        />

        <p className="text-neutral-400">
          Loading your dashboard...
        </p>

      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center py-16">

        <p role="alert" className="text-red-400 mb-5">
          {error || "Dashboard unavailable"}
        </p>

        <button
          onClick={() => setRefresh((prev) => prev + 1)}
          className="bg-lime-400 text-black font-bold
          rounded-lg px-6 py-3"
        >
          Try Again
        </button>

      </div>
    );
  }

  const {
    member,
    membership,
    upcomingMembership,
    remainingDays,
    totalCheckIns,
    recentAttendance,
    recentReceipts,
  } = data;

  const latestReceipt = recentReceipts[0];

  const duration = membership
    ? Math.max(
        1,
        Math.ceil(
          (
            new Date(membership.endDate) -
            new Date(membership.startDate)
          ) / 86400000
        )
      )
    : 1;

  const remainingPercentage = Math.min(
    100,
    Math.max(0, remainingDays / duration * 100)
  );

  const features = [
    {
      label: "Weight Training",
      enabled: membership?.features?.weightTraining,
    },
    {
      label: "Cardio",
      enabled: membership?.features?.cardio,
    },
    {
      label: "Personal Training",
      enabled: membership?.features?.personalTrainer,
    },
    {
      label: "Diet Guidance",
      enabled: membership?.features?.dietGuidance,
    },
  ];

  return (
    <div className="space-y-6">

      {/* Welcome Section */}

      <div className="flex items-start justify-between gap-4">

        <div>
          <p className="text-lime-400 text-xs tracking-widest">
            YOUR FITNESS JOURNEY
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Welcome, {member.name.split(" ")[0]}!
          </h1>

          <p className="text-neutral-400 text-sm mt-2">
            Every workout brings you closer to your goal.
          </p>

          <p className="text-neutral-500 text-xs mt-3">
            Member ID: {member.memberId}
          </p>
        </div>

        <button
          onClick={() => setRefresh((prev) => prev + 1)}
          aria-label="Refresh dashboard"
          className="bg-neutral-900 border border-white/10
          rounded-lg p-3"
        >
          <RefreshCw size={20} />
        </button>

      </div>

      {/* Active Membership */}

      <div className="bg-gradient-to-br from-neutral-900
      to-lime-950/30 border border-lime-400/20
      rounded-2xl p-6">

        <div className="flex justify-between items-center">

          <p className="text-neutral-400 text-xs tracking-widest">
            YOUR MEMBERSHIP
          </p>

          <span className={`text-xs px-3 py-1 rounded-full ${
            membership
              ? "bg-lime-400/10 text-lime-400"
              : "bg-orange-400/10 text-orange-400"
          }`}>
            {membership ? "Active" : "No Active Plan"}
          </span>

        </div>

        {membership ? (

          <>

            <h2 className="text-2xl font-bold mt-5">
              {membership.planName}
            </h2>

            <div className="mt-6">

              <h3 className="text-5xl text-lime-400 font-black">
                {remainingDays}

                <span className="text-xl ml-2 font-semibold">
                  days
                </span>
              </h3>

              <p className="text-neutral-400 text-sm mt-2">
                Remaining membership validity
              </p>

            </div>

            <div className="h-2.5 rounded-full
            bg-neutral-800 overflow-hidden mt-5">

              <div
                className="h-full bg-lime-400 rounded-full"
                style={{
                  width: `${remainingPercentage}%`,
                }}
              />

            </div>

            <div className="grid grid-cols-2 gap-5
            border-t border-white/10 mt-6 pt-5">

              <div>
                <p className="text-neutral-500 text-xs">
                  Started On
                </p>

                <p className="font-semibold mt-1">
                  {formatDate(membership.startDate)}
                </p>
              </div>

              <div>
                <p className="text-neutral-500 text-xs">
                  Valid Until
                </p>

                <p className="font-semibold mt-1">
                  {formatDate(membership.endDate)}
                </p>
              </div>

            </div>

            {remainingDays <= 7 && (
              <p className="bg-orange-400/10 text-orange-400
              rounded-lg p-3 text-sm mt-5">
                Your membership is expiring soon.
                Contact reception to renew.
              </p>
            )}

          </>

        ) : (

          <div className="py-7">

            <h2 className="text-xl font-bold">
              No Active Membership
            </h2>

            <p className="text-neutral-400 text-sm mt-3">
              Contact the gym reception to purchase
              or renew your membership.
            </p>

          </div>

        )}

      </div>

      {/* Upcoming Membership */}

      {upcomingMembership && (
        <div className={`${panelClass} flex gap-4`}>

          <CalendarDays className="text-blue-400 shrink-0" />

          <div>
            <p className="text-blue-400 text-xs">
              UPCOMING MEMBERSHIP
            </p>

            <h3 className="font-bold mt-2">
              {upcomingMembership.planName}
            </h3>

            <p className="text-neutral-400 text-sm mt-2">
              Starts on {formatDate(upcomingMembership.startDate)}
            </p>
          </div>

        </div>
      )}

      {/* Statistics */}

      <div className="grid grid-cols-2 gap-4">

        <div className={panelClass}>

          <Fingerprint
            size={26}
            className="text-lime-400"
          />

          <p className="text-neutral-400 text-xs mt-4">
            Total Check-ins
          </p>

          <h3 className="text-2xl font-bold mt-2">
            {totalCheckIns}
          </h3>

        </div>

        <div className={panelClass}>

          <Receipt
            size={26}
            className="text-blue-400"
          />

          <p className="text-neutral-400 text-xs mt-4">
            Latest Payment
          </p>

          <h3 className="text-2xl font-bold mt-2">
            {latestReceipt
              ? formatMoney(latestReceipt.amountPaid)
              : "—"}
          </h3>

        </div>

      </div>

      {/* Membership Benefits */}

      {membership && (
        <div className={panelClass}>

          <h2 className="text-lg font-bold mb-5">
            Your Membership Benefits
          </h2>

          <div className="grid sm:grid-cols-2 gap-3">

            {features.map((feature) => (

              <div
                key={feature.label}
                className={`flex items-center gap-3
                rounded-lg p-3 border border-white/5 ${
                  feature.enabled
                    ? "bg-lime-400/5 text-lime-400"
                    : "bg-neutral-950 text-neutral-600"
                }`}
              >

                <CheckCircle size={19} />

                <span className="text-sm">
                  {feature.label}
                </span>

                {!feature.enabled && (
                  <span className="ml-auto text-xs">
                    Not included
                  </span>
                )}

              </div>

            ))}

          </div>

        </div>
      )}

      {/* Recent Attendance */}

      <div className={panelClass}>

        <div className="flex items-center justify-between mb-5">

          <h2 className="text-lg font-bold">
            Recent Attendance
          </h2>

          <Link
            to="/member/attendance"
            className="text-lime-400 text-xs
            flex items-center gap-1"
          >
            View All
            <ArrowRight size={15} />
          </Link>

        </div>

        <div className="space-y-3">

          {recentAttendance.map((record) => {

            const minutes = record.checkOut
              ? Math.max(
                  0,
                  Math.floor(
                    (
                      new Date(record.checkOut) -
                      new Date(record.checkIn)
                    ) / 60000
                  )
                )
              : null;

            return (
              <div
                key={record._id}
                className="bg-neutral-950 border border-white/5
                rounded-xl p-4 flex items-center gap-3"
              >

                <CheckCircle
                  size={22}
                  className="text-lime-400 shrink-0"
                />

                <div className="flex-1">

                  <p className="font-medium text-sm">
                    {formatDate(record.checkIn)}
                  </p>

                  <p className="text-neutral-500 text-xs mt-1">
                    {formatTime(record.checkIn)} –{" "}
                    {record.checkOut
                      ? formatTime(record.checkOut)
                      : "In progress"}
                  </p>

                </div>

                <span className="text-lime-400 text-xs
                flex items-center gap-1">

                  <Clock size={14} />

                  {minutes !== null
                    ? `${minutes} min`
                    : "Open"}

                </span>

              </div>
            );
          })}

          {recentAttendance.length === 0 && (
            <p className="text-neutral-500 text-center
            text-sm py-6">
              No attendance records yet.
            </p>
          )}

        </div>

      </div>

      {/* Recent Payments */}

      <div className={panelClass}>

        <div className="flex items-center justify-between mb-5">

          <h2 className="text-lg font-bold">
            Recent Payments
          </h2>

          <Link
            to="/member/receipts"
            className="text-lime-400 text-xs
            flex items-center gap-1"
          >
            View All
            <ArrowRight size={15} />
          </Link>

        </div>

        <div className="space-y-3">

          {recentReceipts.map((receipt) => (

            <div
              key={receipt._id}
              className="bg-neutral-950 border border-white/5
              rounded-xl p-4 flex items-center gap-3"
            >

              <Receipt
                size={22}
                className="text-blue-400 shrink-0"
              />

              <div className="flex-1">

                <p className="font-medium text-sm">
                  {receipt.planName}
                </p>

                <p className="text-neutral-500 text-xs mt-1">
                  {formatDate(receipt.issuedAt)}
                </p>

                <p className="text-neutral-500 text-xs
                uppercase mt-1">
                  {receipt.paymentMethod}
                </p>

              </div>

              <p className="text-lime-400 font-bold text-sm">
                {formatMoney(receipt.amountPaid)}
              </p>

            </div>

          ))}

          {recentReceipts.length === 0 && (
            <p className="text-neutral-500 text-center
            text-sm py-6">
              No payment receipts yet.
            </p>
          )}

        </div>

      </div>

    </div>
  );
}

export default MemberDashboard;