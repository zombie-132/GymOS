import { useState, useEffect, useCallback } from "react";

import {
  Bell,
  MessageCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  Play,
  FlaskConical,
  Clock,
  CheckCircle,
  Copy,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const statusColors = {
  pending: "bg-orange-400/10 text-orange-400",
  processing: "bg-blue-400/10 text-blue-400",
  sent: "bg-blue-400/10 text-blue-400",
  delivered: "bg-green-400/10 text-green-400",
  read: "bg-lime-400/10 text-lime-400",
  failed: "bg-red-400/10 text-red-400",
  skipped: "bg-neutral-400/10 text-neutral-400",
};

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      })
    : "—";

function Notifications() {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [mode, setMode] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [preview, setPreview] = useState(null);

  const canAccess = ["owner", "receptionist"].includes(
    user?.role
  );

  // Fetch notification history

  const fetchNotifications = useCallback(async (signal) => {
    if (!canAccess) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.get("/notifications", {
        params: {
          status,
          page,
          limit: 20,
        },
        signal,
      });

      setNotifications(response.data.data);
      setPagination(response.data.pagination);
      setMode(response.data.mode || "unknown");

    } catch (err) {
      if (signal?.aborted) return;

      setNotifications([]);

      setError(
        err.response?.data?.message ||
        "Unable to load notifications."
      );

    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [status, page, canAccess]);

   useEffect(() => {
  const controller = new AbortController();

  const timer = setTimeout(() => {
    fetchNotifications(controller.signal);
  }, 0);

  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}, [fetchNotifications]);

  // Simulate WhatsApp message

  const handleSimulation = async (notification) => {
    setBusyId(notification._id);
    setError("");
    setSuccess("");

    try {
      const response = await api.post(
        `/notifications/${notification._id}/simulate`
      );

      setPreview(response.data.data);

      setSuccess(
        "Simulation successful. No actual message was sent."
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to simulate notification."
      );

    } finally {
      setBusyId(null);
    }
  };

  // Copy simulated message

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(preview.message);

      setSuccess("Message copied successfully.");

    } catch {
      setError("Unable to copy message.");
    }
  };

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
            COMMUNICATION MANAGEMENT
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Notifications
          </h1>

          <p className="text-neutral-400 mt-2">
            Manage member communication and WhatsApp notifications.
          </p>
        </div>

        <button
          onClick={() => fetchNotifications()}
          disabled={loading}
          className="flex items-center gap-2
          bg-neutral-900 border border-white/10
          px-4 py-3 rounded-lg hover:border-lime-400"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />

          Refresh
        </button>

      </div>

      {/* Simulation Notice */}

      {mode === "simulation" && (
        <div className="flex items-start gap-4
        bg-orange-400/5 border border-orange-400/20
        rounded-xl p-5">

          <FlaskConical
            size={25}
            className="text-orange-400 shrink-0"
          />

          <div>
            <h3 className="font-semibold text-orange-400">
              Simulation Mode
            </h3>

            <p className="text-neutral-400 text-sm mt-2">
              Notifications are available for testing.
              No actual WhatsApp messages will be sent.
            </p>
          </div>

        </div>
      )}

      {/* Messages */}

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

        {[
          {
            title: "Matching Notifications",
            value: pagination.total,
            icon: Bell,
            color: "text-blue-400",
          },
          {
            title: "Pending on This Page",
            value: notifications.filter(
              (item) => item.status === "pending"
            ).length,
            icon: Clock,
            color: "text-orange-400",
          },
          {
            title: "Delivered / Read on This Page",
            value: notifications.filter(
              (item) =>
                ["delivered", "read"].includes(item.status)
            ).length,
            icon: CheckCircle,
            color: "text-lime-400",
          },
        ].map((stat) => {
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
                {loading ? "..." : error ? "—" : stat.value}
              </h2>
            </div>
          );
        })}

      </div>

      {/* Status Filter */}

      <div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="bg-neutral-900 border
          border-white/10 rounded-lg px-4 py-3"
        >

          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="sent">Sent</option>
          <option value="delivered">Delivered</option>
          <option value="read">Read</option>
          <option value="failed">Failed</option>
          <option value="skipped">Skipped</option>

        </select>
      </div>

      {/* Notification History */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left whitespace-nowrap">

            <thead className="bg-neutral-950
            text-neutral-400 text-sm">

              <tr>
                {[
                  "Member",
                  "Notification",
                  "Channel",
                  "Recipient",
                  "Scheduled At",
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

              {!loading && notifications.map((item) => (
                <tr
                  key={item._id}
                  className="hover:bg-white/5"
                >

                  <td className="px-5 py-4">

                    <p className="font-medium">
                      {item.memberId?.name || "Unavailable"}
                    </p>

                    <p className="text-xs text-neutral-500 mt-1">
                      {item.memberId?.memberId}
                    </p>

                  </td>

                  <td className="px-5 py-4">

                    <p className="text-sm font-medium">
                      {item.title}
                    </p>

                    <p className="text-xs text-neutral-500
                    mt-1 capitalize">
                      {item.type?.replaceAll("_", " ")}
                    </p>

                  </td>

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-2
                    text-sm capitalize">

                      {item.channel === "whatsapp" && (
                        <MessageCircle
                          size={17}
                          className="text-green-400"
                        />
                      )}

                      {item.channel}

                    </div>

                  </td>

                  <td className="px-5 py-4
                  text-sm text-neutral-400">
                    {item.channel === "whatsapp"
                      ? `+${item.recipient}`
                      : item.recipient}
                  </td>

                  <td className="px-5 py-4
                  text-sm text-neutral-400">
                    {formatDate(item.scheduledAt)}
                  </td>

                  <td className="px-5 py-4">

                    <span className={`text-xs rounded-full
                    px-3 py-1 capitalize ${
                      statusColors[item.status] ||
                      "text-neutral-400"
                    }`}>
                      {item.status}
                    </span>

                  </td>

                  <td className="px-5 py-4">

                    {mode === "simulation" &&
                      item.status === "pending" &&
                      item.channel === "whatsapp" &&
                      item.type === "payment_receipt" && (

                        <button
                          onClick={() => handleSimulation(item)}
                          disabled={busyId !== null}
                          className="flex items-center gap-2
                          text-lime-400 text-sm
                          disabled:opacity-40"
                        >

                          <Play size={16} />

                          {busyId === item._id
                            ? "Simulating..."
                            : "Simulate"}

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
            Loading notifications...
          </p>
        ) : notifications.length === 0 ? (
          <div className="py-20 text-center">

            <Bell
              size={45}
              className="mx-auto text-neutral-600 mb-4"
            />

            <h3 className="text-lg font-semibold">
              {error
                ? "Unable to load notifications"
                : "No notifications found"}
            </h3>

            <p className="text-neutral-500 text-sm mt-2">
              Payment notifications appear here when
              members have enabled WhatsApp consent.
            </p>

          </div>
        ) : null}

        {/* Pagination */}

        <div className="flex items-center justify-between
        p-4 border-t border-white/10">

          <p className="text-sm text-neutral-500">
            {pagination.totalPages === 0
              ? "No pages"
              : `Page ${page} of ${pagination.totalPages}`}
          </p>

          <div className="flex gap-2">

            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((prev) => prev - 1)}
              aria-label="Previous page"
              className="border border-white/10
              p-2 rounded-lg disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              disabled={
                page >= pagination.totalPages || loading
              }
              onClick={() => setPage((prev) => prev + 1)}
              aria-label="Next page"
              className="border border-white/10
              p-2 rounded-lg disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>

          </div>

        </div>

      </div>

      {/* WhatsApp Message Preview */}

      {preview && (
        <div className="fixed inset-0 z-[100]
        bg-black/80 backdrop-blur-sm flex
        items-center justify-center p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-title"
            className="w-full max-w-lg max-h-[90dvh]
            overflow-y-auto bg-neutral-900
            border border-white/10 rounded-2xl"
          >

            <div className="flex items-center justify-between
            border-b border-white/10 p-5">

              <div>
                <h2
                  id="preview-title"
                  className="text-xl font-bold"
                >
                  WhatsApp Preview
                </h2>

                <p className="text-orange-400 text-xs mt-1">
                  Simulated message — not sent
                </p>
              </div>

              <button
                onClick={() => setPreview(null)}
                aria-label="Close preview"
                className="text-neutral-400 hover:text-white"
              >
                <X size={23} />
              </button>

            </div>

            <div className="p-5 space-y-4">

              <p className="text-sm text-neutral-400">
                Recipient: +{preview.recipient}
              </p>

              <div className="rounded-xl overflow-hidden
              bg-[#0b141a]">

                <div className="bg-[#202c33]
                flex items-center gap-3 p-4">

                  <MessageCircle
                    size={25}
                    className="text-green-400"
                  />

                  <div>
                    <p className="font-semibold">
                      Gym Notification
                    </p>

                    <p className="text-xs text-neutral-400">
                      Message Preview
                    </p>
                  </div>

                </div>

                <div className="p-4">

                  <div className="bg-[#005c4b]
                  rounded-xl p-4 text-sm text-white
                  whitespace-pre-wrap break-words">
                    {preview.message}
                  </div>

                </div>

              </div>

              <button
                onClick={copyMessage}
                className="w-full bg-lime-400 text-black
                font-bold rounded-lg py-3 flex
                items-center justify-center gap-2"
              >
                <Copy size={18} />
                Copy Message
              </button>

              <button
                onClick={() => setPreview(null)}
                className="w-full border border-white/10
                rounded-lg py-3 text-sm"
              >
                Close Preview
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default Notifications;