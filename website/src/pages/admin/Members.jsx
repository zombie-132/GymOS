import { useState, useEffect, useCallback } from "react";

import {
  Users,
  UserPlus,
  Search,
  Pencil,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Fingerprint,
  Trash2,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import MemberForm from "../../components/admin/MemberForm";
import EnableAccountForm from "../../components/admin/EnableAccountForm";

function Members() {
  const { user } = useAuth();

  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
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
  const [editingMember, setEditingMember] = useState(null);
  const [portalMember, setPortalMember] = useState(null);

  const [deletingMember, setDeletingMember] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch members

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/members", {
        params: {
          search,
          status,
          page,
          limit: 20,
        },
      });

      setMembers(response.data.data);
      setPagination(response.data.pagination);

    } catch (err) {
      setMembers([]);

      setError(
        err.response?.data?.message ||
        "Unable to load members."
      );

    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const timer = setTimeout(fetchMembers, 350);

    return () => clearTimeout(timer);
  }, [fetchMembers]);

  // Add member

  const openAddForm = () => {
    setEditingMember(null);
    setFormOpen(true);
    setSuccess("");
  };

  // Edit member

  const openEditForm = (member) => {
    setEditingMember(member);
    setFormOpen(true);
    setSuccess("");
  };

  const handleSuccess = () => {
    setFormOpen(false);

    setSuccess(
      editingMember
        ? "Member updated successfully."
        : "Member registered successfully."
    );

    setEditingMember(null);

    if (page !== 1) {
      setPage(1);
    } else {
      fetchMembers();
    }
  };

  // Activate or deactivate member

  const handleStatusChange = async (member) => {
    const action = member.isActive
      ? "deactivate"
      : "activate";

    if (!window.confirm(
      `Are you sure you want to ${action} ${member.name}?`
    )) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.patch(`/members/${member._id}/status`, {
        isActive: !member.isActive,
      });

      setSuccess(`Member ${action}d successfully.`);

      await fetchMembers();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update member status."
      );
    }
  };

  // Assign or remove biometric ID

  const handleBiometricAssignment = async (member) => {
    const value = window.prompt(
      "Enter biometric ID. Leave empty to remove it.",
      member.biometricId || ""
    );

    if (value === null) return;

    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/members/${member._id}/biometric`,
        {
          biometricId: value.trim() || null,
        }
      );

      setSuccess("Biometric ID updated successfully.");

      await fetchMembers();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to assign biometric ID."
      );
    }
  };

  // Enable member portal

  const openPortalForm = (member) => {
    setError("");
    setSuccess("");
    setPortalMember(member);
  };

  const handlePortalSuccess = (message) => {
    setPortalMember(null);

    setSuccess(
      message || "Member portal account created successfully."
    );

    fetchMembers();
  };

  // Delete member

  const openDeleteForm = (member) => {
    setError("");
    setSuccess("");
    setDeletingMember(member);
  };

  const handleDelete = async () => {
    if (
      !deletingMember ||
      deleting ||
      user?.role !== "owner"
    ) {
      return;
    }

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await api.delete(`/members/${deletingMember._id}`);

      setDeletingMember(null);
      setSuccess("Member deleted successfully.");

      if (members.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchMembers();
      }

    } catch (err) {
      setDeletingMember(null);

      setError(
        err.response?.data?.message ||
        "Unable to delete member."
      );

    } finally {
      setDeleting(false);
    }
  };

  // Role-based access

  if (!["owner", "receptionist"].includes(user?.role)) {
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
            MEMBER MANAGEMENT
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Members
          </h1>

          <p className="text-neutral-400 mt-2">
            Manage and organize your gym community.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="bg-lime-400 text-black font-bold
          px-5 py-3 rounded-lg flex items-center gap-2
          hover:bg-lime-300"
        >
          <UserPlus size={20} />
          Add Member
        </button>

      </div>

      {/* Messages */}

      {error && (
        <p
          role="alert"
          className="text-red-400 bg-red-500/10
          border border-red-500/20 p-4 rounded-lg"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          className="text-lime-400 bg-lime-400/10
          border border-lime-400/20 p-4 rounded-lg"
        >
          {success}
        </p>
      )}

      {/* Member Count */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-xl p-6">

        <Users
          size={26}
          className="text-lime-400 mb-4"
        />

        <p className="text-neutral-400 text-sm">
          Matching Members
        </p>

        <h2 className="text-4xl font-bold mt-2">
          {loading ? "..." : pagination.total}
        </h2>

      </div>

      {/* Search and Filters */}

      <div className="flex flex-col md:flex-row gap-4">

        <div className="flex-1 flex items-center gap-3
        bg-neutral-900 border border-white/10
        rounded-lg px-4">

          <Search
            size={20}
            className="text-neutral-500"
          />

          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, phone or member ID..."
            className="w-full bg-transparent py-3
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
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          onClick={fetchMembers}
          disabled={loading}
          aria-label="Refresh members"
          className="bg-neutral-900 border
          border-white/10 rounded-lg px-4 py-3"
        >
          <RefreshCw
            size={19}
            className={loading ? "animate-spin" : ""}
          />
        </button>

      </div>

      {/* Members Table */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left whitespace-nowrap">

            <thead className="bg-neutral-950
            text-neutral-400 text-sm">

              <tr>

                {[
                  "Member ID",
                  "Member Name",
                  "Phone",
                  "Joining Date",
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

              {members.map((member) => (

                <tr
                  key={member._id}
                  className="hover:bg-white/5"
                >

                  {/* Member ID */}

                  <td className="px-5 py-4
                  text-xs text-neutral-400">

                    {member.memberId}

                  </td>

                  {/* Member Name */}

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-3">

                      <div className="w-10 h-10
                      rounded-full bg-lime-400/10
                      text-lime-400 flex items-center
                      justify-center font-bold">

                        {member.name.charAt(0).toUpperCase()}

                      </div>

                      <div>

                        <p className="font-medium">
                          {member.name}
                        </p>

                        <p className="text-xs
                        text-neutral-500 mt-1">
                          {member.email || "No email"}
                        </p>

                      </div>

                    </div>

                  </td>

                  {/* Phone */}

                  <td className="px-5 py-4 text-sm">
                    {member.phone}
                  </td>

                  {/* Joining Date */}

                  <td className="px-5 py-4
                  text-sm text-neutral-400">

                    {new Date(member.joiningDate)
                      .toLocaleDateString("en-IN")}

                  </td>

                  {/* Status */}

                  <td className="px-5 py-4">

                    <span className={`text-xs px-3 py-1
                    rounded-full ${
                      member.isActive
                        ? "bg-green-500/10 text-green-400"
                        : "bg-red-500/10 text-red-400"
                    }`}>

                      {member.isActive ? "Active" : "Inactive"}

                    </span>

                  </td>

                  {/* Member Actions */}

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-3">

                      {/* Edit Member */}

                      <button
                        onClick={() => openEditForm(member)}
                        aria-label={`Edit ${member.name}`}
                        title="Edit member"
                        className="text-neutral-400
                        hover:text-lime-400"
                      >
                        <Pencil size={17} />
                      </button>

                      {/* Biometric Assignment */}

                      {user?.role === "owner" && (

                        <button
                          onClick={() =>
                            handleBiometricAssignment(member)
                          }
                          title={`Biometric ID: ${
                            member.biometricId || "Not assigned"
                          }`}
                          aria-label={`Assign biometric ID to ${member.name}`}
                          className="text-neutral-400
                          hover:text-lime-400"
                        >
                          <Fingerprint size={18} />
                        </button>

                      )}

                      {/* Enable Member Portal */}

                      {user?.role === "owner" &&
                        member.isActive &&
                        !member.userId && (

                          <button
                            onClick={() => openPortalForm(member)}
                            className="text-blue-400
                            hover:text-blue-300 text-xs"
                            title="Enable member portal"
                          >
                            Enable Login
                          </button>

                      )}

                      {/* Portal Status */}

                      {member.userId && (

                        <span className="text-lime-400
                        bg-lime-400/10 px-2 py-1
                        rounded-md text-xs">

                          Portal Enabled

                        </span>

                      )}

                      {/* Activate / Deactivate */}

                      {user?.role === "owner" && (

                        <button
                          onClick={() => handleStatusChange(member)}
                          className={`text-xs ${
                            member.isActive
                              ? "text-red-400"
                              : "text-lime-400"
                          }`}
                        >

                          {member.isActive
                            ? "Deactivate"
                            : "Activate"}

                        </button>

                      )}

                      {/* Delete Member */}

                      {user?.role === "owner" && (

                        <button
                          onClick={() => openDeleteForm(member)}
                          disabled={deleting || Boolean(member.userId)}
                          title={
                            member.userId
                              ? "Members with linked accounts cannot be deleted"
                              : "Delete member"
                          }
                          aria-label={`Delete ${member.name}`}
                          className="text-red-400
                          hover:text-red-300
                          hover:bg-red-500/10
                          p-2 rounded-md transition-colors
                          disabled:opacity-30
                          disabled:cursor-not-allowed"
                        >
                          <Trash2 size={18} />
                        </button>

                      )}

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* Empty State */}

        {loading ? (

          <p className="py-20 text-center text-neutral-500">
            Loading members...
          </p>

        ) : members.length === 0 && error ? (

          <p className="py-20 text-center text-red-400">
            Unable to load members.
          </p>

        ) : members.length === 0 ? (

          <div className="py-20 text-center">

            <Users
              size={45}
              className="mx-auto text-neutral-600 mb-4"
            />

            <h3 className="font-semibold text-lg">
              No members found
            </h3>

            <p className="text-neutral-500 text-sm mt-2">
              Register a member or try a different search.
            </p>

            <button
              onClick={openAddForm}
              className="text-lime-400 mt-5
              text-sm font-semibold"
            >
              + Add New Member
            </button>

          </div>

        ) : null}

        {/* Pagination */}

        <div className="border-t border-white/10
        flex items-center justify-between p-4">

          <p className="text-sm text-neutral-500">

            {pagination.totalPages === 0
              ? "No pages"
              : `Page ${page} of ${pagination.totalPages}`}

          </p>

          <div className="flex gap-2">

            <button
              disabled={page <= 1 || loading || deleting}
              onClick={() => setPage((prev) => prev - 1)}
              aria-label="Previous page"
              className="border border-white/10
              p-2 rounded-md disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              disabled={
                page >= pagination.totalPages ||
                loading ||
                deleting
              }
              onClick={() => setPage((prev) => prev + 1)}
              aria-label="Next page"
              className="border border-white/10
              p-2 rounded-md disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>

          </div>

        </div>

      </div>

      {/* Member Form */}

      {formOpen && (

        <MemberForm
          member={editingMember}
          onClose={() => setFormOpen(false)}
          onSuccess={handleSuccess}
        />

      )}

      {/* Enable Account Form */}

      {portalMember && (

        <EnableAccountForm
          member={portalMember}
          onClose={() => setPortalMember(null)}
          onSuccess={handlePortalSuccess}
        />

      )}

      {/* Delete Confirmation Modal */}

      {deletingMember && (

        <div className="fixed inset-0 z-50
        bg-black/75 backdrop-blur-sm
        flex items-center justify-center p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-member-title"
            className="w-full max-w-md bg-neutral-900
            border border-white/10 rounded-2xl
            p-6 shadow-2xl"
          >

            <div className="w-12 h-12 rounded-xl
            bg-red-500/10 text-red-400
            flex items-center justify-center mb-5">

              <Trash2 size={24} />

            </div>

            <h2
              id="delete-member-title"
              className="text-xl font-bold"
            >
              Delete Member?
            </h2>

            <p className="text-neutral-400 text-sm
            leading-relaxed mt-3">

              Are you sure you want to permanently delete
              {" "}
              <strong className="text-white">
                {deletingMember.name}
              </strong>
              ? This action cannot be undone.

            </p>

            <div className="bg-red-500/5
            border border-red-500/20
            rounded-lg p-3 mt-5">

              <p className="text-red-400 text-xs leading-relaxed">

                Members with existing memberships, payments,
                receipts, attendance records or linked accounts
                cannot be deleted. You can deactivate them instead.

              </p>

            </div>

            <div className="flex gap-3 mt-6">

              <button
                autoFocus
                disabled={deleting}
                onClick={() => setDeletingMember(null)}
                className="flex-1 border border-white/10
                rounded-lg px-4 py-3 text-sm
                hover:bg-white/5 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                disabled={deleting}
                onClick={handleDelete}
                className="flex-1 bg-red-600
                hover:bg-red-500 text-white
                font-semibold rounded-lg px-4 py-3
                text-sm disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Member"}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Members;