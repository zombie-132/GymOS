import { useState, useEffect, useCallback } from "react";

import {
  Wallet,
  Plus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Receipt,
  X,
} from "lucide-react";

import { useSearchParams } from "react-router-dom";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import PaymentForm from "../../components/admin/PaymentForm";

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

const methodNames = {
  cash: "Cash",
  upi: "UPI",
  card: "Card",
  bank_transfer: "Bank Transfer",
  online: "Online",
};

const statusColors = {
  completed: "bg-lime-400/10 text-lime-400",
  pending: "bg-orange-400/10 text-orange-400",
  failed: "bg-red-400/10 text-red-400",
  refunded: "bg-purple-400/10 text-purple-400",
};

function Payments() {
  const { user } = useAuth();

  const [searchParams, setSearchParams] = useSearchParams();

  const membershipId = searchParams.get("membershipId");

  const [payments, setPayments] = useState([]);

  const [method, setMethod] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);

  const canAccess = ["owner", "receptionist"].includes(
    user?.role
  );

  // Fetch payment history

  const fetchPayments = useCallback(async (signal) => {
    if (!canAccess) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.get("/payments", {
        params: {
          paymentMethod: method,
          status,
          page,
          limit: 20,
        },
        signal,
      });

      setPayments(response.data.data);
      setPagination(response.data.pagination);

    } catch (err) {
      if (signal?.aborted) return;

      setPayments([]);

      setError(
        err.response?.data?.message ||
        "Unable to load payments."
      );

    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [method, status, page, canAccess]);

  useEffect(() => {
  const controller = new AbortController();

  const timer = setTimeout(() => {
    fetchPayments(controller.signal);
  }, 0);

  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}, [fetchPayments]);

  // Open payment form directly from Memberships page

   useEffect(() => {
  if (!membershipId || !canAccess) return;

  const timer = setTimeout(() => {
    setFormOpen(true);
  }, 0);

  return () => clearTimeout(timer);
}, [membershipId, canAccess]);

  const closeForm = () => {
    setFormOpen(false);
    setSearchParams({});
  };

  const handleSuccess = (result) => {
    closeForm();

    setPaymentResult(result);

    if (page !== 1) {
      setPage(1);
    } else {
      fetchPayments();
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
            FINANCIAL MANAGEMENT
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Payments
          </h1>

          <p className="text-neutral-400 mt-2">
            Record payments and manage transaction history.
          </p>

        </div>

        <button
          onClick={() => setFormOpen(true)}
          className="bg-lime-400 text-black font-bold
          px-5 py-3 rounded-lg flex items-center gap-2
          hover:bg-lime-300"
        >
          <Plus size={20} />
          Record Payment
        </button>

      </div>

      {error && (
        <p role="alert" className="text-red-400
        bg-red-500/10 border border-red-500/20
        rounded-lg p-4">
          {error}
        </p>
      )}

      {/* Payment Count */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-xl p-6">

        <Wallet
          size={28}
          className="text-lime-400 mb-4"
        />

        <p className="text-neutral-400 text-sm">
          Matching Transactions
        </p>

        <h2 className="text-4xl font-bold mt-2">
          {loading ? "..." : error ? "—" : pagination.total}
        </h2>

      </div>

      {/* Filters */}

      <div className="flex flex-wrap items-center gap-3">

        <select
          value={method}
          onChange={(e) => {
            setMethod(e.target.value);
            setPage(1);
          }}
          className="bg-neutral-900 border
          border-white/10 rounded-lg px-4 py-3"
        >
          <option value="all">All Payment Methods</option>
          <option value="cash">Cash</option>
          <option value="upi">UPI</option>
          <option value="card">Card</option>
          <option value="bank_transfer">Bank Transfer</option>
          <option value="online">Online</option>
        </select>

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
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>

        <button
          onClick={() => fetchPayments()}
          disabled={loading}
          aria-label="Refresh payments"
          className="bg-neutral-900 border
          border-white/10 rounded-lg px-4 py-3"
        >
          <RefreshCw
            size={19}
            className={loading ? "animate-spin" : ""}
          />
        </button>

      </div>

      {/* Payment History */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left whitespace-nowrap">

            <thead className="bg-neutral-950
            text-neutral-400 text-sm">

              <tr>

                {[
                  "Payment ID",
                  "Member",
                  "Plan",
                  "Amount",
                  "Method",
                  "Reference",
                  "Payment Date",
                  "Received By",
                  "Status",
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

              {!loading && !error && payments.map((payment) => (
                <tr
                  key={payment._id}
                  className="hover:bg-white/5"
                >

                  <td className="px-5 py-4
                  text-neutral-500 text-xs">
                    {payment.paymentId}
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-medium">
                      {payment.memberId?.name || "Unavailable"}
                    </p>

                    <p className="text-xs text-neutral-500 mt-1">
                      {payment.memberId?.memberId}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm">
                    {payment.membershipId?.planName || "—"}
                  </td>

                  <td className="px-5 py-4
                  text-lime-400 font-semibold">
                    {formatPrice(payment.amount)}
                  </td>

                  <td className="px-5 py-4 text-sm">
                    {methodNames[payment.paymentMethod]}
                  </td>

                  <td className="px-5 py-4
                  text-xs text-neutral-400">
                    {payment.transactionId || "—"}
                  </td>

                  <td className="px-5 py-4
                  text-sm text-neutral-400">
                    {formatDate(payment.paymentDate)}
                  </td>

                  <td className="px-5 py-4 text-sm">
                    {payment.receivedBy?.name || "—"}
                  </td>

                  <td className="px-5 py-4">

                    <span className={`rounded-full
                    px-3 py-1 text-xs capitalize ${
                      statusColors[payment.status] ||
                      "text-neutral-400"
                    }`}>

                      {payment.status}

                    </span>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

        {/* Empty State */}

        {loading ? (
          <p className="py-20 text-center text-neutral-500">
            Loading payments...
          </p>
        ) : error ? (
          <p className="py-20 text-center text-red-400">
            Unable to load payments.
          </p>
        ) : payments.length === 0 ? (
          <div className="py-20 text-center">

            <Wallet
              size={45}
              className="mx-auto text-neutral-600 mb-4"
            />

            <h3 className="text-lg font-semibold">
              No payments found
            </h3>

            <p className="text-neutral-500 text-sm mt-2">
              Record a membership payment to get started.
            </p>

          </div>
        ) : null}

        {/* Pagination */}

        <div className="flex items-center justify-between
        border-t border-white/10 p-4">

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
              className="border border-white/10 p-2
              rounded-md disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              disabled={
                page >= pagination.totalPages || loading
              }
              onClick={() => setPage((prev) => prev + 1)}
              aria-label="Next page"
              className="border border-white/10 p-2
              rounded-md disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>

          </div>

        </div>

      </div>

      {/* Payment Form */}

      {formOpen && (
        <PaymentForm
          membershipId={membershipId}
          onClose={closeForm}
          onSuccess={handleSuccess}
        />
      )}

      {/* Payment Success Modal */}

      {paymentResult && (
        <div className="fixed inset-0 z-[100]
        bg-black/70 backdrop-blur-sm flex
        items-center justify-center p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-success-title"
            className="bg-neutral-900 border border-white/10
            rounded-2xl w-full max-w-md p-7 space-y-5"
          >

            <div className="flex justify-end">
              <button
                aria-label="Close confirmation"
                onClick={() => setPaymentResult(null)}
              >
                <X size={23} />
              </button>
            </div>

            <CheckCircle
              size={60}
              className="text-lime-400 mx-auto"
            />

            <div className="text-center">

              <h2
                id="payment-success-title"
                className="text-2xl font-bold"
              >
                Payment Successful
              </h2>

              <p className="text-4xl font-bold
              text-lime-400 mt-4">
                {formatPrice(paymentResult.payment.amount)}
              </p>

              <p className="text-neutral-400 text-sm mt-2">
                Paid via{" "}
                {methodNames[paymentResult.payment.paymentMethod]}
              </p>

            </div>

            <div className="bg-neutral-950 border
            border-white/10 rounded-lg p-4 space-y-3">

              <div className="flex justify-between gap-3 text-sm">

                <span className="text-neutral-400">
                  Member
                </span>

                <span>
                  {paymentResult.receipt.memberName}
                </span>

              </div>

              <div className="flex justify-between gap-3 text-sm">

                <span className="text-neutral-400">
                  Membership
                </span>

                <span className="text-lime-400 capitalize">
                  {paymentResult.membership.status}
                </span>

              </div>

              <div className="border-t border-white/10 pt-3">

                <div className="flex items-center gap-2
                text-lime-400 text-sm">

                  <Receipt size={18} />
                  Receipt Generated

                </div>

                <p className="text-xs text-neutral-400
                mt-2 break-all">
                  {paymentResult.receipt.receiptNumber}
                </p>

              </div>

            </div>

            <button
              onClick={() => setPaymentResult(null)}
              className="w-full bg-lime-400 text-black
              font-bold rounded-lg py-3"
            >
              Done
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default Payments;