import { useState, useEffect, useCallback } from "react";

import {
  Users,
  UserCheck,
  LogOut,
  Fingerprint,
  RefreshCw,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import CheckInForm from "../../components/admin/CheckInForm";
import BiometricSimulator from "../../components/admin/BiometricSimulator";

const getToday = () =>
  new Date(Date.now() + 330 * 60000)
    .toISOString()
    .slice(0, 10);

const formatTime = (date) =>
  date
    ? new Date(date).toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      })
    : "—";

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
  });

function Attendance() {
  const { user } = useAuth();

  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [mode, setMode] = useState("");

  const [date, setDate] = useState(getToday());
  const [method, setMethod] = useState("all");
  const [inside, setInside] = useState(false);
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [checkInOpen, setCheckInOpen] = useState(false);
  const [simulatorOpen, setSimulatorOpen] = useState(false);

  const canAccess = [
    "owner",
    "receptionist",
    "trainer",
  ].includes(user?.role);

  const canSimulate = [
    "owner",
    "receptionist",
  ].includes(user?.role);

  // Load attendance and statistics

  const fetchAttendance = useCallback(async (signal) => {
    if (!canAccess) return;

    setLoading(true);
    setError("");

    try {
      const [attendanceResponse, statsResponse] =
        await Promise.all([
          api.get("/attendance", {
            params: {
              date: inside ? undefined : date || undefined,
              method,
              inside: inside ? "true" : undefined,
              page,
              limit: 20,
            },
            signal,
          }),

          api.get("/attendance/stats", { signal }),
        ]);

      setRecords(attendanceResponse.data.data);
      setPagination(attendanceResponse.data.pagination);
      setStats(statsResponse.data.data);
      setMode(statsResponse.data.mode);

    } catch (err) {
      if (signal?.aborted) return;

      setRecords([]);
      setStats(null);

      setError(
        err.response?.data?.message ||
        "Unable to load attendance."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [date, method, inside, page, canAccess]);

 useEffect(() => {
  const controller = new AbortController();

  const timer = setTimeout(() => {
    fetchAttendance(controller.signal);
  }, 0);

  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}, [fetchAttendance]);
  // Record check-out

  const handleCheckOut = async (record) => {
    const member = record.memberId;

    if (!member?._id) return;

    if (!window.confirm(`Check out ${member.name}?`)) {
      return;
    }

    setBusyId(record._id);
    setError("");
    setSuccess("");

    try {
      const response = await api.post(
        "/attendance/check-out",
        { memberId: member._id }
      );

      setSuccess(
        `Check-out successful. Workout duration: ${
          response.data.data.durationMinutes
        } minutes.`
      );

      await fetchAttendance();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to check out."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleCheckInSuccess = (message) => {
    setCheckInOpen(false);
    setSuccess(message);

    if (page !== 1) {
      setPage(1);
    } else {
      fetchAttendance();
    }
  };

  const statCards = [
    {
      title: "Today's Check-ins",
      value: stats?.todayCheckIns,
      icon: Users,
      color: "text-blue-400",
    },
    {
      title: "Currently Inside",
      value: stats?.currentlyInside,
      icon: UserCheck,
      color: "text-lime-400",
    },
    {
      title: "Today's Check-outs",
      value: stats?.todayCheckOuts,
      icon: LogOut,
      color: "text-purple-400",
    },
  ];

  if (!canAccess) {
    return (
      <p className="text-red-400">
        You are not authorized to access this module.
      </p>
    );
  }

  return (
    <div className="space-y-7">

      {/* Page Header */}

      <div className="flex flex-wrap items-center
      justify-between gap-4">

        <div>
          <p className="text-lime-400 text-xs tracking-widest">
            ATTENDANCE MANAGEMENT
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Attendance
          </h1>

          <p className="text-neutral-400 mt-2">
            Track gym entry, exit and member activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={() => {
              setSuccess("");
              setCheckInOpen(true);
            }}
            className="bg-lime-400 text-black font-bold
            px-5 py-3 rounded-lg flex items-center gap-2"
          >
            <UserCheck size={20} />
            Manual Check-in
          </button>

          {canSimulate && mode === "simulation" && (
            <button
              onClick={() => setSimulatorOpen(true)}
              className="bg-neutral-900 border border-white/10
              px-5 py-3 rounded-lg flex items-center gap-2
              hover:border-lime-400"
            >
              <Fingerprint
                size={20}
                className="text-lime-400"
              />

              Biometric Simulator
            </button>
          )}

        </div>
      </div>

      {/* Notifications */}

      {error && (
        <p role="alert" className="bg-red-500/10
        border border-red-500/20 text-red-400
        rounded-lg p-4">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="bg-lime-400/10
        border border-lime-400/20 text-lime-400
        rounded-lg p-4">
          {success}
        </p>
      )}

      {/* Statistics */}

      <div className="grid sm:grid-cols-3 gap-4">

        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-neutral-900 border
              border-white/10 rounded-xl p-6"
            >
              <Icon size={25} className={stat.color} />

              <p className="text-neutral-400 text-sm mt-4">
                {stat.title}
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {loading ? "..." : stat.value ?? "—"}
              </h2>
            </div>
          );
        })}

      </div>

      {/* Filters */}

      <div className="flex flex-wrap items-center gap-3">

        <input
          type="date"
          value={date}
          disabled={inside}
          onChange={(e) => {
            setDate(e.target.value);
            setPage(1);
          }}
          className="bg-neutral-900 border border-white/10
          rounded-lg px-4 py-3 disabled:opacity-40"
        />

        <select
          value={method}
          onChange={(e) => {
            setMethod(e.target.value);
            setPage(1);
          }}
          className="bg-neutral-900 border border-white/10
          rounded-lg px-4 py-3"
        >
          <option value="all">All Methods</option>
          <option value="manual">Manual</option>
          <option value="fingerprint">Fingerprint</option>
          <option value="qr">QR</option>
        </select>

        <label className="flex items-center gap-2
        bg-neutral-900 border border-white/10
        rounded-lg px-4 py-3 text-sm">

          <input
            type="checkbox"
            checked={inside}
            onChange={(e) => {
              setInside(e.target.checked);
              setPage(1);
            }}
            className="accent-lime-400"
          />

          Currently Inside

        </label>

        <button
          onClick={() => fetchAttendance()}
          disabled={loading}
          aria-label="Refresh attendance"
          className="bg-neutral-900 border border-white/10
          rounded-lg p-3"
        >
          <RefreshCw
            size={20}
            className={loading ? "animate-spin" : ""}
          />
        </button>

      </div>

      {/* Attendance History */}

      <div className="bg-neutral-900 border border-white/10
      rounded-xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left whitespace-nowrap">

            <thead className="bg-neutral-950
            text-neutral-400 text-sm">

              <tr>
                {[
                  "Member",
                  "Date",
                  "Check-in",
                  "Check-out",
                  "Duration",
                  "Method",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 font-medium"
                  >
                    {heading}
                  </th>
                ))}
              </tr>

            </thead>

            <tbody className="divide-y divide-white/5">

              {!loading && records.map((record) => (
                <tr key={record._id} className="hover:bg-white/5">

                  <td className="px-5 py-4">
                    <p className="font-medium">
                      {record.memberId?.name || "Unavailable"}
                    </p>

                    <p className="text-xs text-neutral-500 mt-1">
                      {record.memberId?.memberId}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm">
                    {formatDate(record.checkIn)}
                  </td>

                  <td className="px-5 py-4 text-sm">
                    {formatTime(record.checkIn)}
                  </td>

                  <td className="px-5 py-4 text-sm">
                    {formatTime(record.checkOut)}
                  </td>

                  <td className="px-5 py-4 text-sm">
                    {record.durationMinutes != null
                      ? `${record.durationMinutes} min`
                      : "—"}
                  </td>

                  <td className="px-5 py-4 text-sm capitalize">
                    {record.method}
                  </td>

                  <td className="px-5 py-4 text-sm">

                    {record.status === "denied" ? (
                      <span className="text-red-400">
                        Denied
                      </span>
                    ) : record.checkOut ? (
                      <span className="text-neutral-400">
                        Checked Out
                      </span>
                    ) : (
                      <span className="text-lime-400">
                        Inside
                      </span>
                    )}

                  </td>

                  <td className="px-5 py-4">

                    {!record.checkOut &&
                      record.status === "present" && (
                        <button
                          disabled={busyId !== null}
                          onClick={() => handleCheckOut(record)}
                          className="flex items-center gap-2
                          text-orange-400 text-sm
                          disabled:opacity-40"
                        >
                          <LogOut size={16} />

                          {busyId === record._id
                            ? "Saving..."
                            : "Check Out"}
                        </button>
                    )}

                  </td>

                </tr>
              ))}

            </tbody>
          </table>

        </div>

        {/* Empty State */}

        {loading ? (
          <p className="py-20 text-center text-neutral-500">
            Loading attendance...
          </p>
        ) : records.length === 0 ? (
          <div className="py-20 text-center">

            <CalendarDays
              size={45}
              className="mx-auto text-neutral-600 mb-4"
            />

            <h3 className="font-semibold text-lg">
              {error
                ? "Unable to load attendance"
                : "No attendance records found"}
            </h3>

            <p className="text-neutral-500 text-sm mt-2">
              Check in a member or change the filters.
            </p>

          </div>
        ) : null}

        {/* Pagination */}

        <div className="flex items-center justify-between
        border-t border-white/10 p-4">

          <p className="text-neutral-500 text-sm">
            {pagination.totalPages
              ? `Page ${page} of ${pagination.totalPages}`
              : "No pages"}
          </p>

          <div className="flex gap-2">

            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((prev) => prev - 1)}
              aria-label="Previous page"
              className="border border-white/10
              rounded-lg p-2 disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              disabled={page >= pagination.totalPages || loading}
              onClick={() => setPage((prev) => prev + 1)}
              aria-label="Next page"
              className="border border-white/10
              rounded-lg p-2 disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>

          </div>
        </div>

      </div>

      {checkInOpen && (
        <CheckInForm
          onClose={() => setCheckInOpen(false)}
          onSuccess={handleCheckInSuccess}
        />
      )}

      {simulatorOpen && (
        <BiometricSimulator
          onClose={() => setSimulatorOpen(false)}
          onSuccess={(message) => {
            setSuccess(message);
            fetchAttendance();
          }}
        />
      )}

    </div>
  );
}

export default Attendance;