import { useState, useEffect, useCallback } from "react";

import {
  Users,
  UserPlus,
  Clock,
  TrendingUp,
  Search,
  Phone,
  Pencil,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Eye,
  X,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import EnquiryForm from "../../components/admin/EnquiryForm";

const statusColors = {
  new: "bg-blue-400/10 text-blue-400",
  contacted: "bg-purple-400/10 text-purple-400",
  interested: "bg-orange-400/10 text-orange-400",
  converted: "bg-lime-400/10 text-lime-400",
  not_interested: "bg-red-400/10 text-red-400",
};

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "—";

const formatDateTime = (date) =>
  date
    ? new Date(date).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      })
    : "—";

function Enquiries() {
  const { user } = useAuth();

  const [enquiries, setEnquiries] = useState([]);
  const [stats, setStats] = useState(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [source, setSource] = useState("all");
  const [dueOnly, setDueOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingEnquiry, setEditingEnquiry] = useState(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  const canAccess = ["owner", "receptionist"].includes(
    user?.role
  );

  // Fetch enquiries and statistics

  const fetchEnquiries = useCallback(async (signal) => {
    if (!canAccess) return;

    setLoading(true);
    setError("");

    try {
      const [response, statsResponse] =
        await Promise.all([
          api.get("/enquiries", {
            params: {
              search,
              status: dueOnly ? "all" : status,
              source,
              followUp: dueOnly ? "due" : undefined,
              page,
              limit: 20,
            },
            signal,
          }),

          api.get("/enquiries/stats", { signal }),
        ]);

      if (signal?.aborted) return;

      setEnquiries(response.data.data);
      setPagination(response.data.pagination);
      setStats(statsResponse.data.data);

    } catch (err) {
      if (signal?.aborted) return;

      setEnquiries([]);
      setStats(null);

      setError(
        err.response?.data?.message ||
        "Unable to load enquiries."
      );

    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [search, status, source, dueOnly, page, canAccess]);

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      fetchEnquiries(controller.signal);
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchEnquiries]);

  // Open enquiry form

  const openAddForm = () => {
    setEditingEnquiry(null);
    setSuccess("");
    setFormOpen(true);
  };

  const openEditForm = (enquiry) => {
    setEditingEnquiry(enquiry);
    setSuccess("");
    setFormOpen(true);
  };

  const handleSuccess = (message) => {
    setFormOpen(false);
    setEditingEnquiry(null);
    setSuccess(message);

    if (page !== 1) {
      setPage(1);
    } else {
      fetchEnquiries();
    }
  };

  // Convert customer into registered member

  const handleConversion = async (enquiry) => {
    if (!window.confirm(
      `Convert ${enquiry.name} into a registered gym member?`
    )) {
      return;
    }

    setBusyId(enquiry._id);
    setError("");
    setSuccess("");

    try {
      const response = await api.post(
        `/enquiries/${enquiry._id}/convert`
      );

      const member = response.data.data.member;

      setSuccess(
        `${member.name} registered successfully. ` +
        `Member ID: ${member.memberId}`
      );

      await fetchEnquiries();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to convert enquiry."
      );

    } finally {
      setBusyId(null);
    }
  };

  const statCards = [
    {
      title: "Total Enquiries",
      value: stats?.totalEnquiries,
      icon: Users,
      color: "text-blue-400",
    },
    {
      title: "New Enquiries",
      value: stats?.newEnquiries,
      icon: UserPlus,
      color: "text-lime-400",
    },
    {
      title: "Due Follow-ups",
      value: stats?.pendingFollowUps,
      icon: Clock,
      color: "text-orange-400",
    },
    {
      title: "Conversion Rate",
      value: stats
        ? `${stats.conversionRate}%`
        : "—",
      icon: TrendingUp,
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

      {/* Page Heading */}

      <div className="flex flex-wrap items-center
      justify-between gap-4">

        <div>
          <p className="text-lime-400 text-xs tracking-widest">
            CUSTOMER RELATIONSHIP MANAGEMENT
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Enquiries
          </h1>

          <p className="text-neutral-400 mt-2">
            Manage leads, follow-ups and member conversions.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="bg-lime-400 text-black font-bold
          px-5 py-3 rounded-lg flex items-center gap-2"
        >
          <UserPlus size={20} />
          Add Enquiry
        </button>

      </div>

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

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">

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

      {/* Search and Filters */}

      <div className="flex flex-wrap items-center gap-3">

        <div className="flex-1 min-w-[200px] flex
        items-center gap-3 bg-neutral-900
        border border-white/10 rounded-lg px-4">

          <Search size={20} className="text-neutral-500" />

          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, phone or email..."
            className="w-full bg-transparent
            outline-none py-3 text-sm"
          />

        </div>

        <select
          value={status}
          disabled={dueOnly}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="bg-neutral-900 border border-white/10
          rounded-lg px-4 py-3 disabled:opacity-40"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="interested">Interested</option>
          <option value="converted">Converted</option>
          <option value="not_interested">Not Interested</option>
        </select>

        <select
          value={source}
          onChange={(e) => {
            setSource(e.target.value);
            setPage(1);
          }}
          className="bg-neutral-900 border border-white/10
          rounded-lg px-4 py-3"
        >
          <option value="all">All Sources</option>
          <option value="website">Website</option>
          <option value="walk_in">Walk-in</option>
          <option value="phone">Phone</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="referral">Referral</option>
        </select>

        <label className="flex items-center gap-2
        bg-neutral-900 border border-white/10
        rounded-lg px-4 py-3 text-sm">

          <input
            type="checkbox"
            checked={dueOnly}
            onChange={(e) => {
              setDueOnly(e.target.checked);
              setPage(1);
            }}
            className="accent-lime-400"
          />

          Due Follow-ups

        </label>

        <button
          onClick={() => fetchEnquiries()}
          disabled={loading}
          aria-label="Refresh enquiries"
          className="bg-neutral-900 border border-white/10
          rounded-lg p-3"
        >
          <RefreshCw
            size={20}
            className={loading ? "animate-spin" : ""}
          />
        </button>

      </div>

      {/* Enquiries Table */}

      <div className="bg-neutral-900 border border-white/10
      rounded-xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left whitespace-nowrap">

            <thead className="bg-neutral-950
            text-neutral-400 text-sm">

              <tr>
                {[
                  "Customer",
                  "Fitness Goal",
                  "Package",
                  "Source",
                  "Date",
                  "Follow-up",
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

              {!loading && enquiries.map((enquiry) => (
                <tr
                  key={enquiry._id}
                  className="hover:bg-white/5"
                >

                  <td className="px-5 py-4">

                    <p className="font-medium">
                      {enquiry.name}
                    </p>

                    <p className="text-neutral-500 text-xs mt-1">
                      {enquiry.phone}
                    </p>

                  </td>

                  <td className="px-5 py-4 text-sm">
                    {enquiry.fitnessGoal || "—"}
                  </td>

                  <td className="px-5 py-4 text-sm">

                    <p>{enquiry.interestedPlan || "Undecided"}</p>

                    <p className="text-neutral-500 text-xs mt-1">
                      {enquiry.duration
                        ? `${enquiry.duration} month(s)`
                        : "Duration undecided"}
                    </p>

                  </td>

                  <td className="px-5 py-4 text-sm capitalize">
                    {enquiry.source.replaceAll("_", " ")}
                  </td>

                  <td className="px-5 py-4 text-sm">
                    {formatDate(enquiry.createdAt)}
                  </td>

                  <td className="px-5 py-4 text-sm">

                    <span className={
                      enquiry.followUpDate &&
                      new Date(enquiry.followUpDate) <= new Date() &&
                      ["new", "contacted", "interested"]
                        .includes(enquiry.status)
                        ? "text-orange-400"
                        : "text-neutral-400"
                    }>
                      {formatDateTime(enquiry.followUpDate)}
                    </span>

                  </td>

                  <td className="px-5 py-4">

                    <span className={`rounded-full
                    px-3 py-1 text-xs capitalize ${
                      statusColors[enquiry.status] || ""
                    }`}>
                      {enquiry.status.replaceAll("_", " ")}
                    </span>

                  </td>

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-4">

                      <button
                        onClick={() => setSelectedEnquiry(enquiry)}
                        title="View details"
                        aria-label="View enquiry details"
                        className="text-neutral-400 hover:text-white"
                      >
                        <Eye size={18} />
                      </button>

                      {enquiry.status !== "converted" && (
                        <>

                          <a
                            href={`tel:+91${enquiry.phone}`}
                            title="Call customer"
                            aria-label="Call customer"
                            className="text-blue-400"
                          >
                            <Phone size={17} />
                          </a>

                          <button
                            onClick={() => openEditForm(enquiry)}
                            title="Update enquiry"
                            aria-label="Update enquiry"
                            className="text-neutral-400
                            hover:text-lime-400"
                          >
                            <Pencil size={17} />
                          </button>

                          {enquiry.status !== "not_interested" && (
                            <button
                              onClick={() => handleConversion(enquiry)}
                              disabled={busyId !== null}
                              title="Convert to member"
                              aria-label="Convert to member"
                              className="text-lime-400
                              disabled:opacity-40"
                            >
                              <UserPlus size={18} />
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
          <p className="text-center text-neutral-500 py-20">
            Loading enquiries...
          </p>
        ) : enquiries.length === 0 ? (
          <div className="py-20 text-center">

            <MessageCircle
              size={45}
              className="mx-auto text-neutral-600 mb-4"
            />

            <h3 className="font-semibold text-lg">
              {error
                ? "Unable to load enquiries"
                : "No enquiries found"}
            </h3>

            <p className="text-neutral-500 text-sm mt-2">
              Register a customer or change the filters.
            </p>

          </div>
        ) : null}

        {/* Pagination */}

        <div className="flex items-center justify-between
        p-4 border-t border-white/10">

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
              disabled={
                page >= pagination.totalPages || loading
              }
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

      {/* Add or Update Enquiry */}

      {formOpen && (
        <EnquiryForm
          enquiry={editingEnquiry}
          onClose={() => setFormOpen(false)}
          onSuccess={handleSuccess}
        />
      )}

      {/* Enquiry Details */}

      {selectedEnquiry && (
        <div className="fixed inset-0 z-[100] bg-black/80
        backdrop-blur-sm flex items-center justify-center p-4">

          <div className="bg-neutral-900 border border-white/10
          rounded-2xl w-full max-w-lg max-h-[90dvh]
          overflow-y-auto p-6 space-y-5">

            <div className="flex justify-between items-center">

              <h2 className="text-xl font-bold">
                Enquiry Details
              </h2>

              <button
                onClick={() => setSelectedEnquiry(null)}
                aria-label="Close details"
              >
                <X size={24} />
              </button>

            </div>

            {[
              ["Name", selectedEnquiry.name],
              ["Phone", selectedEnquiry.phone],
              ["Email", selectedEnquiry.email],
              ["Fitness Goal", selectedEnquiry.fitnessGoal],
              ["Package", selectedEnquiry.interestedPlan],
              ["Status", selectedEnquiry.status],
              ["Message", selectedEnquiry.message],
              ["Notes", selectedEnquiry.notes],
              [
                "Follow-up",
                formatDateTime(selectedEnquiry.followUpDate),
              ],
              [
                "Assigned Staff",
                selectedEnquiry.assignedTo?.name,
              ],
              [
                "Converted Member ID",
                selectedEnquiry.convertedMemberId?.memberId,
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="border-b border-white/5 pb-3"
              >
                <p className="text-neutral-500 text-xs mb-1">
                  {label}
                </p>

                <p className="text-sm whitespace-pre-wrap
                break-words">
                  {value || "—"}
                </p>
              </div>
            ))}

          </div>
        </div>
      )}

    </div>
  );
}

export default Enquiries;