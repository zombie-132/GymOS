import { useState, useEffect } from "react";

import {
  Receipt,
  Download,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { downloadReceipt } from "../../utils/downloadReceipt";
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

const formatMoney = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const formatMethod = (method) =>
  String(method || "").replaceAll("_", " ").toUpperCase();

function MemberReceipts() {
  const [receipts, setReceipts] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [downloading, setDownloading] = useState(false);

  // Fetch receipts

  useEffect(() => {
    const controller = new AbortController();

    const fetchReceipts = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(
          "/member-portal/receipts",
          {
            params: { page },
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        setReceipts(response.data.data);
        setPagination(response.data.pagination);

      } catch (err) {
        if (controller.signal.aborted) return;

        setReceipts([]);

        setError(
          err.response?.data?.message ||
          "Unable to load payment receipts."
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchReceipts();

    return () => controller.abort();

  }, [page]);

  // Download receipt PDF

  const handleDownload = async (receipt) => {
    setDownloadError("");
    setDownloading(true);

    try {
      await downloadReceipt(receipt);

    } catch {
      setDownloadError(
        "Unable to generate PDF. Please try again."
      );

    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div>

        <p className="text-lime-400 text-xs tracking-widest">
          PAYMENT HISTORY
        </p>

        <h1 className="text-3xl font-bold mt-2">
          My Receipts
        </h1>

        <p className="text-neutral-400 text-sm mt-2">
          View and download your membership payment receipts.
        </p>

      </div>

      {/* Error Messages */}

      {error && (
        <p
          role="alert"
          className="bg-red-500/10 text-red-400
          rounded-lg p-4 text-sm"
        >
          {error}
        </p>
      )}

      {downloadError && (
        <p
          role="alert"
          className="bg-red-500/10 text-red-400
          rounded-lg p-4 text-sm"
        >
          {downloadError}
        </p>
      )}

      {/* Total Receipts */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-2xl p-6">

        <Receipt
          size={30}
          className="text-lime-400 mb-4"
        />

        <p className="text-neutral-400 text-sm">
          Total Receipts
        </p>

        <h2 className="text-4xl font-bold mt-2">
          {loading ? "..." : error ? "—" : pagination.total}
        </h2>

      </div>

      {/* Receipt List */}

      {loading ? (

        <p className="text-center text-neutral-500 py-16">
          Loading receipts...
        </p>

      ) : error ? null : receipts.length === 0 ? (

        <div className="bg-neutral-900 rounded-2xl
        border border-white/10 p-10 text-center">

          <Receipt
            size={45}
            className="mx-auto text-neutral-600 mb-4"
          />

          <h3 className="font-semibold">
            No Receipts Found
          </h3>

          <p className="text-neutral-500 text-sm mt-2">
            Your membership receipts will appear here.
          </p>

        </div>

      ) : (

        <div className="space-y-4">

          {receipts.map((receipt) => (

            <div
              key={receipt._id}
              className="bg-neutral-900 border
              border-white/10 rounded-2xl p-5"
            >

              <div className="flex justify-between
              items-start gap-4">

                <div>

                  <p className="text-xs text-neutral-500">
                    {receipt.receiptNumber}
                  </p>

                  <h3 className="font-bold mt-2">
                    {receipt.planName}
                  </h3>

                  <p className="text-neutral-400 text-xs mt-2">
                    {formatDate(receipt.issuedAt)}
                  </p>

                </div>

                <div className="text-right">

                  <p className="text-lime-400 font-bold text-xl">
                    {formatMoney(receipt.amountPaid)}
                  </p>

                  <p className="text-neutral-500 text-xs mt-2">
                    {formatMethod(receipt.paymentMethod)}
                  </p>

                </div>

              </div>

              {/* Receipt Actions */}

              <div className="border-t border-white/10
              mt-5 pt-4 flex gap-3">

                <button
                  onClick={() => {
                    setDownloadError("");
                    setSelectedReceipt(receipt);
                  }}
                  className="flex-1 border border-white/10
                  rounded-lg py-3 text-sm flex
                  items-center justify-center gap-2"
                >

                  <Eye size={17} />
                  View Receipt

                </button>

                <button
                  onClick={() => handleDownload(receipt)}
                  disabled={downloading}
                  className="flex-1 bg-lime-400 text-black
                  font-bold rounded-lg py-3 text-sm
                  flex items-center justify-center gap-2
                  disabled:opacity-50"
                >

                  <Download size={17} />

                  {downloading ? "Generating..." : "PDF"}

                </button>

              </div>

            </div>

          ))}

        </div>

      )}

      {/* Pagination */}

      {!error && pagination.totalPages > 1 && (

        <div className="flex justify-between
        items-center py-4">

          <button
            disabled={page <= 1 || loading}
            onClick={() => setPage((prev) => prev - 1)}
            className="bg-neutral-900 border border-white/10
            rounded-lg p-3 disabled:opacity-30"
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
            className="bg-neutral-900 border border-white/10
            rounded-lg p-3 disabled:opacity-30"
            aria-label="Next page"
          >

            <ChevronRight size={20} />

          </button>

        </div>

      )}

      {/* Receipt Preview */}

      {selectedReceipt && (

        <div className="fixed inset-0 z-[100]
        bg-black/80 backdrop-blur-sm flex
        items-center justify-center p-4">

          <div className="bg-neutral-900 border border-white/10
          rounded-2xl p-6 w-full max-w-md
          max-h-[90dvh] overflow-y-auto space-y-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-title">

            <div className="flex justify-between items-center">

              <h2
                id="receipt-title"
                className="text-xl font-bold"
              >
                Payment Receipt
              </h2>

              <button
                onClick={() => setSelectedReceipt(null)}
                aria-label="Close receipt"
              >

                <X size={24} />

              </button>

            </div>

            {/* Original Gym Logo */}

            <div className="text-center">

              <img
                src="/optimum-logo.png"
                alt={selectedReceipt.gymName}
                className="w-20 h-20 rounded-full
                object-contain mx-auto"
              />

              <h3 className="font-bold mt-3">
                {selectedReceipt.gymName}
              </h3>

            </div>

            {/* Amount Paid */}

            <div className="bg-lime-400/10
            border border-lime-400/20
            rounded-xl p-6 text-center">

              <p className="text-lime-400 text-sm">
                Recorded Payment
              </p>

              <h3 className="text-4xl text-lime-400
              font-black mt-3">

                {formatMoney(selectedReceipt.amountPaid)}

              </h3>

            </div>

            {/* Receipt Information */}

            {[
              ["Receipt No.", selectedReceipt.receiptNumber],
              ["Gym", selectedReceipt.gymName],
              ["Member", selectedReceipt.memberName],
              ["Package", selectedReceipt.planName],
              ["Start Date", formatDate(selectedReceipt.startDate)],
              ["Valid Until", formatDate(selectedReceipt.endDate)],
              ["Package Cost", formatMoney(selectedReceipt.packageCost)],
              ["Discount", formatMoney(selectedReceipt.discount)],
              ["Tax", formatMoney(selectedReceipt.tax)],
              ["Payment Mode", formatMethod(selectedReceipt.paymentMethod)],
              ["Issued On", formatDate(selectedReceipt.issuedAt)],
            ].map(([label, value]) => (

              <div
                key={label}
                className="flex justify-between gap-4
                text-sm border-b border-white/5 pb-3"
              >

                <span className="text-neutral-400 shrink-0">
                  {label}
                </span>

                <span className="text-right break-words min-w-0">
                  {value}
                </span>

              </div>

            ))}

            {downloadError && (
              <p role="alert" className="text-red-400 text-sm">
                {downloadError}
              </p>
            )}

            {/* Download PDF */}

            <button
              onClick={() => handleDownload(selectedReceipt)}
              disabled={downloading}
              className="w-full bg-lime-400 text-black
              font-bold rounded-lg py-3 flex
              items-center justify-center gap-2
              disabled:opacity-50"
            >

              <Download size={19} />

              {downloading ? "Generating PDF..." : "Download PDF"}

            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default MemberReceipts;