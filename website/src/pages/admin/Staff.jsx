import { useState, useEffect, useCallback } from "react";

import {
  Users,
  UserPlus,
  UserCheck,
  Headset,
  Dumbbell,
  Search,
  Pencil,
  KeyRound,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import StaffForm from "../../components/admin/StaffForm";
import ResetPasswordForm from "../../components/admin/ResetPasswordForm";

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      })
    : "Never";

function Staff() {
  const { user } = useAuth();

  const [staff, setStaff] = useState([]);
  const [stats, setStats] = useState(null);

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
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

  const [formOpen, setFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [resetStaff, setResetStaff] = useState(null);

  const isOwner = user?.role === "owner";

  // Fetch staff directory

  const fetchStaff = useCallback(async (signal) => {
    if (!isOwner) return;

    setLoading(true);
    setError("");

    try {
      const [response, statsResponse] =
        await Promise.all([

          api.get("/staff", {
            params: {
              search,
              role,
              status,
              page,
              limit: 20,
            },
            signal,
          }),

          api.get("/staff/stats", { signal }),

        ]);

      if (signal?.aborted) return;

      setStaff(response.data.data);
      setPagination(response.data.pagination);
      setStats(statsResponse.data.data);

    } catch (err) {
      if (signal?.aborted) return;

      setStaff([]);
      setStats(null);

      setError(
        err.response?.data?.message ||
        "Unable to load staff accounts."
      );

    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [search, role, status, page, isOwner]);

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      fetchStaff(controller.signal);
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchStaff]);

  // Create staff

  const openAddForm = () => {
    setEditingStaff(null);
    setSuccess("");
    setFormOpen(true);
  };

  // Edit staff

  const openEditForm = (item) => {
    setEditingStaff(item);
    setSuccess("");
    setFormOpen(true);
  };

  const handleSuccess = (message) => {
    setFormOpen(false);
    setEditingStaff(null);
    setResetStaff(null);
    setSuccess(message);

    if (page !== 1) {
      setPage(1);
    } else {
      fetchStaff();
    }
  };

  // Activate or deactivate account

  const handleStatusChange = async (item) => {
    const action = item.isActive
      ? "deactivate"
      : "activate";

    if (!window.confirm(
      `Are you sure you want to ${action} ${item.name}?`
    )) {
      return;
    }

    setBusyId(item._id);
    setError("");
    setSuccess("");

    try {
      const response = await api.patch(
        `/staff/${item._id}/status`,
        {
          isActive: !item.isActive,
        }
      );

      setSuccess(response.data.message);

      await fetchStaff();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update staff status."
      );

    } finally {
      setBusyId(null);
    }
  };

  const statCards = [
    {
      title: "Total Staff",
      value: stats?.totalStaff,
      icon: Users,
      color: "text-blue-400",
    },
    {
      title: "Active Staff",
      value: stats?.activeStaff,
      icon: UserCheck,
      color: "text-lime-400",
    },
    {
      title: "Receptionists",
      value: stats?.receptionists,
      icon: Headset,
      color: "text-purple-400",
    },
    {
      title: "Trainers",
      value: stats?.trainers,
      icon: Dumbbell,
      color: "text-orange-400",
    },
  ];

  if (!isOwner) {
    return (
      <p className="text-red-400">
        Only the gym owner can manage staff accounts.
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
            TEAM MANAGEMENT
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Staff Management
          </h1>

          <p className="text-neutral-400 mt-2">
            Manage your gym team and access permissions.
          </p>

        </div>

        <button
          onClick={openAddForm}
          className="bg-lime-400 text-black font-bold
          px-5 py-3 rounded-lg flex items-center gap-2"
        >
          <UserPlus size={20} />
          Add Staff Member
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

      <div className="grid sm:grid-cols-2
      xl:grid-cols-4 gap-4">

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
            placeholder="Search name or email..."
            className="w-full bg-transparent
            outline-none py-3 text-sm"
          />

        </div>

        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="bg-neutral-900 border border-white/10
          rounded-lg px-4 py-3"
        >
          <option value="all">All Roles</option>
          <option value="receptionist">Receptionist</option>
          <option value="trainer">Trainer</option>
        </select>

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
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          onClick={() => fetchStaff()}
          disabled={loading}
          aria-label="Refresh staff"
          className="bg-neutral-900 border border-white/10
          rounded-lg p-3"
        >
          <RefreshCw
            size={20}
            className={loading ? "animate-spin" : ""}
          />
        </button>

      </div>

      {/* Staff Directory */}

      <div className="bg-neutral-900 border border-white/10
      rounded-xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left whitespace-nowrap">

            <thead className="bg-neutral-950
            text-neutral-400 text-sm">

              <tr>
                {[
                  "Staff Member",
                  "Role",
                  "Status",
                  "Last Login",
                  "Created At",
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

              {!loading && staff.map((item) => (
                <tr
                  key={item._id}
                  className="hover:bg-white/5"
                >

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-3">

                      <div className="w-10 h-10 rounded-full
                      bg-lime-400/10 text-lime-400
                      flex items-center justify-center font-bold">

                        {item.name.charAt(0).toUpperCase()}

                      </div>

                      <div>

                        <p className="font-medium">
                          {item.name}
                        </p>

                        <p className="text-neutral-500
                        text-xs mt-1">
                          {item.email}
                        </p>

                      </div>

                    </div>

                  </td>

                  <td className="px-5 py-4">

                    <span className={`text-xs px-3 py-1
                    rounded-full capitalize ${
                      item.role === "trainer"
                        ? "bg-orange-400/10 text-orange-400"
                        : "bg-blue-400/10 text-blue-400"
                    }`}>
                      {item.role}
                    </span>

                  </td>

                  <td className="px-5 py-4">

                    <span className={`text-xs px-3 py-1
                    rounded-full ${
                      item.isActive
                        ? "bg-green-400/10 text-green-400"
                        : "bg-red-400/10 text-red-400"
                    }`}>
                      {item.isActive ? "Active" : "Inactive"}
                    </span>

                  </td>

                  <td className="px-5 py-4 text-sm
                  text-neutral-400">
                    {formatDate(item.lastLogin)}
                  </td>

                  <td className="px-5 py-4 text-sm
                  text-neutral-400">
                    {formatDate(item.createdAt)}
                  </td>

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-4">

                      <button
                        onClick={() => openEditForm(item)}
                        title="Edit staff"
                        aria-label={`Edit ${item.name}`}
                        className="text-neutral-400
                        hover:text-lime-400"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => setResetStaff(item)}
                        title="Reset password"
                        aria-label={`Reset password for ${item.name}`}
                        className="text-orange-400"
                      >
                        <KeyRound size={18} />
                      </button>

                      <button
                        onClick={() => handleStatusChange(item)}
                        disabled={busyId !== null}
                        className={`text-xs disabled:opacity-40 ${
                          item.isActive
                            ? "text-red-400"
                            : "text-lime-400"
                        }`}
                      >
                        {busyId === item._id
                          ? "Saving..."
                          : item.isActive
                          ? "Deactivate"
                          : "Activate"}
                      </button>

                    </div>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

        {/* Empty State */}

        {loading ? (

          <p className="text-center text-neutral-500 py-20">
            Loading staff accounts...
          </p>

        ) : staff.length === 0 ? (

          <div className="py-20 text-center">

            <Users
              size={45}
              className="mx-auto text-neutral-600 mb-4"
            />

            <h3 className="font-semibold text-lg">
              {error
                ? "Unable to load staff"
                : "No staff members found"}
            </h3>

            <p className="text-neutral-500 text-sm mt-2">
              Add a receptionist or trainer to your gym team.
            </p>

            <button
              onClick={openAddForm}
              className="text-lime-400 text-sm
              font-semibold mt-5"
            >
              + Add Staff Member
            </button>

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

      {/* Staff Form */}

      {formOpen && (
        <StaffForm
          staff={editingStaff}
          onClose={() => setFormOpen(false)}
          onSuccess={handleSuccess}
        />
      )}

      {/* Password Reset Form */}

      {resetStaff && (
        <ResetPasswordForm
          staff={resetStaff}
          onClose={() => setResetStaff(null)}
          onSuccess={handleSuccess}
        />
      )}

    </div>
  );
}

export default Staff;