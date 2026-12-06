import {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  Receipt,
  Search,
  Eye,
  Download,
  Link2,
  MessageCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ReceiptView from "../../components/ReceiptView";
import { downloadReceipt } from "../../utils/downloadReceipt";

const formatPrice = (value) =>
  Number(value).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

function Receipts() {
  const { user } = useAuth();

  const [receipts, setReceipts] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [selectedReceipt, setSelectedReceipt] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isOwner = user?.role === "owner";

  const canAccess = ["owner", "receptionist"].includes(
    user?.role
  );

  // Fetch receipt directory

  const fetchReceipts = useCallback(async (signal) => {
    if (!canAccess) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.get("/receipts", {
        params: {
          search,
          whatsappStatus: status,
          page,
          limit: 20,
        },
        signal,
      });

      setReceipts(response.data.data);
      setPagination(response.data.pagination);

    } catch (err) {
      if (signal?.aborted) return;

      setReceipts([]);

      setError(
        err.response?.data?.message ||
        "Unable to load receipts."
      );

    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [search, status, page, canAccess]);

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      fetchReceipts(controller.signal);
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchReceipts]);

  // Preview receipt

  const openReceipt = (receipt) => {
    setSelectedReceipt(receipt);
  };

  // Get secure public receipt link

  const getReceiptLink = async (receipt) => {
    const response = await api.get(
      `/receipts/${receipt._id}`
    );

    const details = response.data.data;

    if (details.isRevoked || !details.publicToken) {
      throw new Error("Public receipt link is unavailable.");
    }

    return `${window.location.origin}/receipt/${details.publicToken}`;
  };

  // Copy receipt link

  const copyReceiptLink = async (receipt) => {
    setBusyId(receipt._id);
    setError("");
    setSuccess("");

    try {
      const link = await getReceiptLink(receipt);

      await navigator.clipboard.writeText(link);

      setSuccess("Receipt link copied successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to copy receipt link."
      );
    } finally {
      setBusyId(null);
    }
  };

  // Manual WhatsApp sharing

  const shareReceipt = async (receipt) => {
    setBusyId(receipt._id);
    setError("");
    setSuccess("");

    // Open window immediately to avoid popup blocking

    const popup = window.open(
      "about:blank",
      "_blank"
    );

    if (!popup) {
      setError("Please allow popups to share the receipt.");
      setBusyId(null);
      return;
    }

    popup.opener = null;

    try {
      const link = await getReceiptLink(receipt);

      const message =
        `Hello ${receipt.memberName},\n\n` +
        `Thank you for your payment of ` +
        `${formatPrice(receipt.amountPaid)} ` +
        `to ${receipt.gymName}.\n\n` +
        `Plan: ${receipt.planName}\n` +
        `Valid From: ${formatDate(receipt.startDate)}\n` +
        `Valid Until: ${formatDate(receipt.endDate)}\n\n` +
        `View and download your receipt:\n${link}`;

      popup.location.href =
        `https://wa.me/?text=${encodeURIComponent(message)}`;

    } catch (err) {
      popup.close();

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to share receipt."
      );
    } finally {
      setBusyId(null);
    }
  };

  // Revoke public access

  const revokeReceipt = async (receipt) => {
    if (!window.confirm(
      "Disable public access to this receipt? " +
      "The original payment record will remain saved."
    )) {
      return;
    }

    setBusyId(receipt._id);
    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/receipts/${receipt._id}/revoke`
      );

      setSuccess("Public receipt access revoked.");

      await fetchReceipts();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to revoke receipt."
      );
    } finally {
      setBusyId(null);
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

      {/* Heading */}

      <div>
        <p className="text-lime-400 text-xs tracking-widest">
          FINANCIAL MANAGEMENT
        </p>

        <h1 className="text-3xl font-bold mt-2">
          Receipts
        </h1>

        <p className="text-neutral-400 mt-2">
          View, download and share membership payment receipts.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-red-400
        bg-red-500/10 border border-red-500/20
        rounded-lg p-4">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="text-lime-400
        bg-lime-400/10 border border-lime-400/20
        rounded-lg p-4">
          {success}
        </p>
      )}

      {/* Statistics */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-xl p-6">

        <Receipt
          size={28}
          className="text-lime-400 mb-4"
        />

        <p className="text-neutral-400 text-sm">
          Matching Receipts
        </p>

        <h2 className="text-4xl font-bold mt-2">
          {loading ? "..." : error ? "—" : pagination.total}
        </h2>

      </div>

      {/* Search and Filters */}

      <div className="flex flex-col md:flex-row gap-3">

        <div className="flex-1 flex items-center gap-3
        bg-neutral-900 border border-white/10
        rounded-lg px-4">

          <Search
            size={19}
            className="text-neutral-500"
          />

          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search receipt, member or plan..."
            className="w-full py-3 bg-transparent
            outline-none text-sm"
          />

        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="bg-neutral-900 border
          border-white/10 rounded-lg px-4 py-3"
        >
          <option value="all">All WhatsApp Statuses</option>
          <option value="pending">Pending</option>
          <option value="sent">Sent</option>
          <option value="delivered">Delivered</option>
          <option value="read">Read</option>
          <option value="failed">Failed</option>
          <option value="skipped">Skipped</option>
        </select>

        <button
          onClick={() => fetchReceipts()}
          disabled={loading}
          aria-label="Refresh receipts"
          className="bg-neutral-900 border
          border-white/10 rounded-lg px-4 py-3"
        >
          <RefreshCw
            size={19}
            className={loading ? "animate-spin" : ""}
          />
        </button>

      </div>

      {/* Receipt Directory */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left whitespace-nowrap">

            <thead className="bg-neutral-950
            text-neutral-400 text-sm">

              <tr>
                {[
                  "Receipt No.",
                  "Member",
                  "Plan",
                  "Amount",
                  "Date",
                  "WhatsApp",
                  "Public Access",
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

              {!loading && receipts.map((receipt) => (
                <tr
                  key={receipt._id}
                  className="hover:bg-white/5"
                >

                  <td className="px-5 py-4
                  text-xs text-neutral-400">
                    {receipt.receiptNumber}
                  </td>

                  <td className="px-5 py-4 font-medium">
                    {receipt.memberName}
                  </td>

                  <td className="px-5 py-4 text-sm">
                    {receipt.planName}
                  </td>

                  <td className="px-5 py-4
                  font-semibold text-lime-400">
                    {formatPrice(receipt.amountPaid)}
                  </td>

                  <td className="px-5 py-4
                  text-sm text-neutral-400">
                    {formatDate(receipt.issuedAt)}
                  </td>

                  <td className="px-5 py-4">

                    <span className="bg-white/5
                    rounded-full px-3 py-1 text-xs
                    capitalize text-neutral-300">
                      {receipt.whatsappStatus}
                    </span>

                  </td>

                  <td className="px-5 py-4">

                    <span className={`text-xs ${
                      receipt.isRevoked
                        ? "text-red-400"
                        : "text-lime-400"
                    }`}>
                      {receipt.isRevoked
                        ? "Revoked"
                        : "Available"}
                    </span>

                  </td>

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-4">

                      <button
                        title="Preview receipt"
                        aria-label="Preview receipt"
                        onClick={() => openReceipt(receipt)}
                        className="text-neutral-400
                        hover:text-white"
                      >
                        <Eye size={18} />
                      </button>

                      <button
                        title="Download PDF"
                        aria-label="Download PDF"
                        onClick={() => downloadReceipt(receipt)}
                        className="text-neutral-400
                        hover:text-lime-400"
                      >
                        <Download size={18} />
                      </button>

                      {!receipt.isRevoked && (
                        <>
                          <button
                            title="Copy receipt link"
                            aria-label="Copy receipt link"
                            disabled={busyId !== null}
                            onClick={() => copyReceiptLink(receipt)}
                            className="text-neutral-400
                            hover:text-lime-400 disabled:opacity-40"
                          >
                            <Link2 size={18} />
                          </button>

                          <button
                            title="Share on WhatsApp"
                            aria-label="Share on WhatsApp"
                            disabled={busyId !== null}
                            onClick={() => shareReceipt(receipt)}
                            className="text-green-400
                            disabled:opacity-40"
                          >
                            <MessageCircle size={18} />
                          </button>

                          {isOwner && (
                            <button
                              disabled={busyId !== null}
                              onClick={() => revokeReceipt(receipt)}
                              className="text-red-400 text-xs
                              disabled:opacity-40"
                            >
                              Revoke
                            </button>
                          )}
                        </>
                      )}

                    </div>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

        {loading ? (
          <p className="py-20 text-center text-neutral-500">
            Loading receipts...
          </p>
        ) : receipts.length === 0 ? (
          <div className="py-20 text-center">

            <Receipt
              size={45}
              className="mx-auto text-neutral-600 mb-4"
            />

            <h3 className="text-lg font-semibold">
              {error
                ? "Unable to load receipts"
                : "No receipts found"}
            </h3>

            <p className="text-neutral-500 text-sm mt-2">
              Receipts are generated automatically after payment.
            </p>

          </div>
        ) : null}

        {/* Pagination */}

        <div className="flex justify-between
        items-center p-4 border-t border-white/10">

          <p className="text-neutral-500 text-sm">
            {pagination.totalPages === 0
              ? "No pages"
              : `Page ${page} of ${pagination.totalPages}`}
          </p>

          <div className="flex gap-2">

            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((prev) => prev - 1)}
              aria-label="Previous page"
              className="p-2 border border-white/10
              rounded-lg disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              disabled={
                page >= pagination.totalPages || loading
              }
              onClick={() => setPage((prev) => prev + 1)}
              aria-label="Next page"
              className="p-2 border border-white/10
              rounded-lg disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>

          </div>

        </div>

      </div>

      {/* Preview Modal */}

      {selectedReceipt && (
        <div className="fixed inset-0 z-[100]
        bg-black/80 backdrop-blur-sm overflow-y-auto
        p-4 sm:p-8">

          <div className="max-w-xl mx-auto">

            <div className="flex justify-end mb-4 print:hidden">

              <button
                aria-label="Close preview"
                onClick={() => setSelectedReceipt(null)}
                className="bg-neutral-900 rounded-full p-3"
              >
                <X size={23} />
              </button>

            </div>

            <ReceiptView receipt={selectedReceipt} />

          </div>

        </div>
      )}

    </div>
  );
}

export default Receipts;