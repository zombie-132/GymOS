import { useState, useEffect } from "react";

import {
  CalendarDays,
  Clock,
  Fingerprint,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

const formatTime = (date) =>
  date
    ? new Date(date).toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      })
    : "—";

function MemberAttendance() {
  const [records, setRecords] = useState([]);
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchAttendance = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(
          "/member-portal/attendance",
          {
            params: { page },
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        setRecords(response.data.data);
        setPagination(response.data.pagination);

      } catch (err) {
        if (controller.signal.aborted) return;

        setRecords([]);

        setError(
          err.response?.data?.message ||
          "Unable to load attendance history."
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAttendance();

    return () => controller.abort();

  }, [page, refresh]);

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">

        <div>
          <p className="text-lime-400 text-xs tracking-widest">
            YOUR WORKOUT ACTIVITY
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Attendance
          </h1>

          <p className="text-neutral-400 text-sm mt-2">
            Track your gym visits and workout sessions.
          </p>
        </div>

        <button
          onClick={() => setRefresh((prev) => prev + 1)}
          disabled={loading}
          aria-label="Refresh attendance"
          className="bg-neutral-900 border border-white/10
          rounded-lg p-3 disabled:opacity-40"
        >
          <RefreshCw
            size={20}
            className={loading ? "animate-spin" : ""}
          />
        </button>

      </div>

      {error && (
        <p role="alert" className="bg-red-500/10
        text-red-400 rounded-lg p-4 text-sm">
          {error}
        </p>
      )}

      {/* Total Visits */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-2xl p-6">

        <Fingerprint
          size={30}
          className="text-lime-400 mb-4"
        />

        <p className="text-neutral-400 text-sm">
          Total Gym Visits
        </p>

        <h2 className="text-4xl font-bold mt-2">
          {loading ? "..." : error ? "—" : pagination.total}
        </h2>

      </div>

      <h2 className="text-xl font-bold">
        Visit History
      </h2>

      {loading ? (

        <p className="py-16 text-center text-neutral-500">
          Loading attendance...
        </p>

      ) : !error && records.length === 0 ? (

        <div className="bg-neutral-900 border
        border-white/10 rounded-2xl p-10 text-center">

          <CalendarDays
            size={40}
            className="mx-auto text-neutral-600 mb-4"
          />

          <h3 className="font-semibold">
            No Attendance Records
          </h3>

          <p className="text-neutral-500 text-sm mt-2">
            Your gym visits will appear here.
          </p>

        </div>

      ) : (

        <div className="space-y-4">

          {records.map((record) => (

            <div
              key={record._id}
              className="bg-neutral-900 border
              border-white/10 rounded-2xl p-5"
            >

              <div className="flex justify-between
              items-center gap-3 mb-5">

                <div className="flex items-center gap-3">

                  <CalendarDays
                    size={22}
                    className="text-lime-400 shrink-0"
                  />

                  <div>
                    <p className="font-semibold text-sm">
                      {formatDate(record.checkIn)}
                    </p>

                    <p className="text-neutral-500
                    text-xs capitalize mt-1">
                      {record.method} check-in
                    </p>
                  </div>

                </div>

                <span className={`text-xs px-3 py-1
                rounded-full ${
                  record.checkOut
                    ? "bg-lime-400/10 text-lime-400"
                    : "bg-orange-400/10 text-orange-400"
                }`}>
                  {record.checkOut ? "Completed" : "Open"}
                </span>

              </div>

              <div className="grid grid-cols-2 gap-4">

                <div className="bg-neutral-950
                rounded-lg p-4">

                  <p className="text-neutral-500 text-xs">
                    Check In
                  </p>

                  <p className="font-semibold mt-2">
                    {formatTime(record.checkIn)}
                  </p>

                </div>

                <div className="bg-neutral-950
                rounded-lg p-4">

                  <p className="text-neutral-500 text-xs">
                    Check Out
                  </p>

                  <p className="font-semibold mt-2">
                    {formatTime(record.checkOut)}
                  </p>

                </div>

              </div>

              <div className="flex items-center gap-2
              text-lime-400 text-sm mt-5">

                <Clock size={17} />

                {record.durationMinutes !== null
                  ? `${record.durationMinutes} minutes`
                  : "Session in progress"}

              </div>

            </div>

          ))}

        </div>

      )}

      {/* Pagination */}

      {!error && pagination.totalPages > 1 && (

        <div className="flex items-center
        justify-between py-4">

          <button
            disabled={page <= 1 || loading}
            onClick={() => setPage((prev) => prev - 1)}
            className="bg-neutral-900 border
            border-white/10 rounded-lg p-3
            disabled:opacity-30"
            aria-label="Previous page"
          >
            <ChevronLeft size={20} />
          </button>

          <p className="text-neutral-400 text-sm">
            Page {page} of {pagination.totalPages}
          </p>

          <button
            disabled={page >= pagination.totalPages || loading}
            onClick={() => setPage((prev) => prev + 1)}
            className="bg-neutral-900 border
            border-white/10 rounded-lg p-3
            disabled:opacity-30"
            aria-label="Next page"
          >
            <ChevronRight size={20} />
          </button>

        </div>

      )}

    </div>
  );
}

export default MemberAttendance;