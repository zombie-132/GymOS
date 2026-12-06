import { useState, useEffect, useCallback } from "react";

import {
  Plus,
  CalendarDays,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Wallet,
} from "lucide-react";

import { Link } from "react-router-dom";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import MembershipForm from "../../components/admin/MembershipForm";

const statusColors = {
  pending: "bg-orange-400/10 text-orange-400",
  scheduled: "bg-blue-400/10 text-blue-400",
  active: "bg-lime-400/10 text-lime-400",
  expired: "bg-red-400/10 text-red-400",
  cancelled: "bg-neutral-400/10 text-neutral-400",
  frozen: "bg-purple-400/10 text-purple-400",
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

const formatPrice = (price) =>
  Number(price).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

function Memberships() {
  const { user } = useAuth();

  const [memberships, setMemberships] = useState([]);

  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formOpen, setFormOpen] = useState(false);

  const canAccess = ["owner", "receptionist"].includes(
    user?.role
  );

  // Fetch memberships

  const fetchMemberships = useCallback(async (signal) => {
    if (!canAccess) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.get("/memberships", {
        params: {
          status,
          page,
          limit: 20,
        },
        signal,
      });

      setMemberships(response.data.data);
      setPagination(response.data.pagination);

    } catch (err) {
      if (signal?.aborted) return;

      setMemberships([]);

      setError(
        err.response?.data?.message ||
        "Unable to load memberships."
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
    fetchMemberships(controller.signal);
  }, 0);

  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}, [fetchMemberships]);

  const openForm = () => {
    setSuccess("");
    setFormOpen(true);
  };

  const handleSuccess = () => {
    setFormOpen(false);

    setSuccess(
      "Membership assigned successfully. Payment is pending."
    );

    if (page !== 1) {
      setPage(1);
    } else {
      fetchMemberships();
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

      {/* Header */}

      <div className="flex flex-wrap items-center
      justify-between gap-4">

        <div>
          <p className="text-lime-400 text-xs tracking-widest">
            MEMBERSHIP MANAGEMENT
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Memberships
          </h1>

          <p className="text-neutral-400 mt-2">
            Manage member subscriptions and renewals.
          </p>
        </div>

        <button
          onClick={openForm}
          className="bg-lime-400 text-black font-bold
          px-5 py-3 rounded-lg flex items-center gap-2
          hover:bg-lime-300"
        >
          <Plus size={20} />
          Assign Membership
        </button>

      </div>

      {/* Notifications */}

      {error && (
        <p role="alert" className="text-red-400 bg-red-500/10
        border border-red-500/20 p-4 rounded-lg">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="text-lime-400 bg-lime-400/10
        border border-lime-400/20 p-4 rounded-lg">
          {success}
        </p>
      )}

      {/* Statistics */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-xl p-6">

        <CalendarDays
          size={26}
          className="text-lime-400 mb-4"
        />

        <p className="text-neutral-400 text-sm">
          Matching Memberships
        </p>

        <h2 className="text-4xl font-bold mt-2">
          {loading ? "..." : error ? "—" : pagination.total}
        </h2>

      </div>

      {/* Filters */}

      <div className="flex flex-wrap items-center gap-3">

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="bg-neutral-900 border border-white/10
          rounded-lg px-4 py-3"
        >

          <option value="all">All Statuses</option>
          <option value="pending">Pending Payment</option>
          <option value="scheduled">Scheduled</option>
          <option value="active">Active</option>
          <option value="expired">Expired</option>
          <option value="cancelled">Cancelled</option>
          <option value="frozen">Frozen</option>

        </select>

        <button
          onClick={() => fetchMemberships()}
          disabled={loading}
          aria-label="Refresh memberships"
          className="bg-neutral-900 border border-white/10
          rounded-lg px-4 py-3"
        >
          <RefreshCw
            size={19}
            className={loading ? "animate-spin" : ""}
          />
        </button>

      </div>

      {/* Membership Table */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left whitespace-nowrap">

            <thead className="bg-neutral-950
            text-neutral-400 text-sm">

              <tr>

                {[
                  "Member",
                  "Plan",
                  "Start Date",
                  "Expiry Date",
                  "Price",
                  "Discount",
                  "Payable",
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

              {!loading && !error && memberships.map((membership) => (
                <tr
                  key={membership._id}
                  className="hover:bg-white/5"
                >

                  <td className="px-5 py-4">

                    <p className="font-medium">
                      {membership.memberId?.name || "Unavailable"}
                    </p>

                    <p className="text-neutral-500 text-xs mt-1">
                      {membership.memberId?.memberId}
                    </p>

                  </td>

                  <td className="px-5 py-4">

                    <p className="text-sm font-medium">
                      {membership.planName}
                    </p>

                    <p className="text-neutral-500 text-xs mt-1">
                      {membership.duration} Month(s)
                    </p>

                  </td>

                  <td className="px-5 py-4 text-sm text-neutral-400">
                    {formatDate(membership.startDate)}
                  </td>

                  <td className="px-5 py-4 text-sm text-neutral-400">
                    {formatDate(membership.endDate)}
                  </td>

                  <td className="px-5 py-4 text-sm">
                    {formatPrice(membership.originalPrice)}
                  </td>

                  <td className="px-5 py-4 text-sm text-neutral-400">
                    {formatPrice(membership.discount)}
                  </td>

                  <td className="px-5 py-4 text-sm
                  text-lime-400 font-semibold">
                    {formatPrice(membership.finalPrice)}
                  </td>

                  <td className="px-5 py-4">

                    <span className={`text-xs px-3 py-1
                    rounded-full capitalize ${
                      statusColors[membership.status] ||
                      "bg-neutral-500/10 text-neutral-400"
                    }`}>
                      {membership.status}
                    </span>

                  </td>

                  <td className="px-5 py-4">

                    {membership.status === "pending" ? (
                      <Link
                        to={`/admin/payments?membershipId=${membership._id}`}
                        className="flex items-center gap-2
                        text-lime-400 text-sm"
                      >
                        <Wallet size={16} />
                        Record Payment
                      </Link>
                    ) : (
                      <span className="text-neutral-500 text-xs">
                        —
                      </span>
                    )}

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

        {/* Loading and Empty States */}

        {loading ? (
          <p className="py-20 text-center text-neutral-500">
            Loading memberships...
          </p>
        ) : error ? (
          <p className="py-20 text-center text-red-400">
            Unable to load memberships.
          </p>
        ) : memberships.length === 0 ? (
          <div className="py-20 text-center">

            <CalendarDays
              size={45}
              className="mx-auto text-neutral-600 mb-4"
            />

            <h3 className="font-semibold text-lg">
              No memberships found
            </h3>

            <p className="text-neutral-500 text-sm mt-2">
              Assign a membership to a registered member.
            </p>

            <button
              onClick={openForm}
              className="text-lime-400 font-semibold text-sm mt-5"
            >
              + Assign Membership
            </button>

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

      {formOpen && (
        <MembershipForm
          onClose={() => setFormOpen(false)}
          onSuccess={handleSuccess}
        />
      )}

    </div>
  );
}

export default Memberships;