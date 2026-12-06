import { useState, useEffect, useCallback } from "react";

import {
  Plus,
  Check,
  X,
  Pencil,
  Layers,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import PlanForm from "../../components/admin/PlanForm";

const facilities = [
  { key: "weightTraining", label: "Weight Training" },
  { key: "cardio", label: "Cardio" },
  { key: "personalTrainer", label: "Personal Trainer" },
  { key: "dietGuidance", label: "Diet Guidance" },
];

function Plans() {
  const { user } = useAuth();

  const [plans, setPlans] = useState([]);
  const [duration, setDuration] = useState("all");
  const [status, setStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const isOwner = user?.role === "owner";

  const canAccess = ["owner", "receptionist"].includes(
    user?.role
  );

  // Fetch plans

  const fetchPlans = useCallback(async () => {
    if (!canAccess) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.get("/plans", {
        params: { duration, status },
      });

      setPlans(response.data.data);

    } catch (err) {
      setPlans([]);

      setError(
        err.response?.data?.message ||
        "Unable to load membership plans."
      );
    } finally {
      setLoading(false);
    }
  }, [duration, status, canAccess]);

  useEffect(() => {
  const timer = setTimeout(() => {
    fetchPlans();
  }, 0);

  return () => clearTimeout(timer);
}, [fetchPlans]);

  // Open create form

  const openCreateForm = () => {
    setEditingPlan(null);
    setSuccess("");
    setFormOpen(true);
  };

  // Open edit form

  const openEditForm = (plan) => {
    setEditingPlan(plan);
    setSuccess("");
    setFormOpen(true);
  };

  // Handle successful submission

  const handleSuccess = () => {
    setSuccess(
      editingPlan
        ? "Plan updated successfully."
        : "Plan created successfully."
    );

    setEditingPlan(null);
    setFormOpen(false);

    fetchPlans();
  };

  // Activate or deactivate plan

  const handleStatusChange = async (plan) => {
    const action = plan.isActive
      ? "deactivate"
      : "activate";

    if (!window.confirm(
      `Are you sure you want to ${action} "${plan.name}"?`
    )) {
      return;
    }

    setUpdatingId(plan._id);
    setError("");
    setSuccess("");

    try {
      await api.patch(`/plans/${plan._id}/status`, {
        isActive: !plan.isActive,
      });

      setSuccess(`Plan ${action}d successfully.`);

      await fetchPlans();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update plan status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatPrice = (price) =>
    price.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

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
            MEMBERSHIP MANAGEMENT
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Membership Plans
          </h1>

          <p className="text-neutral-400 mt-2">
            Manage gym packages, pricing and facilities.
          </p>
        </div>

        {isOwner && (
          <button
            onClick={openCreateForm}
            className="bg-lime-400 text-black font-bold
            px-5 py-3 rounded-lg flex items-center
            gap-2 hover:bg-lime-300"
          >
            <Plus size={20} />
            Create Plan
          </button>
        )}

      </div>

      {/* Status Messages */}

      {error && (
        <p role="alert" className="text-red-400 bg-red-500/10
        border border-red-500/20 rounded-lg p-4">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="text-lime-400 bg-lime-400/10
        border border-lime-400/20 rounded-lg p-4">
          {success}
        </p>
      )}

      {/* Statistics */}

      <div className="grid sm:grid-cols-3 gap-4">

        {[
          {
            label: "Matching Plans",
            value: plans.length,
            color: "text-white",
          },
          {
            label: "Active Plans",
            value: plans.filter((plan) => plan.isActive).length,
            color: "text-lime-400",
          },
          {
            label: "Inactive Plans",
            value: plans.filter((plan) => !plan.isActive).length,
            color: "text-red-400",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-neutral-900 border
            border-white/10 rounded-xl p-5"
          >
            <p className="text-neutral-400 text-sm">
              {stat.label}
            </p>

            <h2 className={`text-3xl font-bold mt-3 ${stat.color}`}>
              {loading ? "..." : error ? "—" : stat.value}
            </h2>
          </div>
        ))}

      </div>

      {/* Filters */}

      <div className="flex flex-wrap items-center gap-3">

        <select
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          className="bg-neutral-900 border border-white/10
          rounded-lg px-4 py-3"
        >
          <option value="all">All Durations</option>
          <option value="1">1 Month</option>
          <option value="3">3 Months</option>
          <option value="6">6 Months</option>
          <option value="12">12 Months</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-neutral-900 border border-white/10
          rounded-lg px-4 py-3"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          onClick={fetchPlans}
          disabled={loading}
          aria-label="Refresh plans"
          className="bg-neutral-900 border border-white/10
          rounded-lg px-4 py-3 hover:border-lime-400"
        >
          <RefreshCw
            size={19}
            className={loading ? "animate-spin" : ""}
          />
        </button>

      </div>

      {/* Membership Plan Cards */}

      {loading ? (
        <div className="py-20 text-center text-neutral-500">
          Loading membership plans...
        </div>
      ) : error ? (
        <div className="py-20 text-center text-red-400">
          Unable to load plans.
        </div>
      ) : plans.length === 0 ? (
        <div className="bg-neutral-900 border border-white/10
        rounded-xl py-20 text-center">

          <Layers
            size={48}
            className="mx-auto text-neutral-600 mb-4"
          />

          <h3 className="text-xl font-semibold">
            No membership plans found
          </h3>

          <p className="text-neutral-500 text-sm mt-2">
            Create a membership package or change your filters.
          </p>

          {isOwner && (
            <button
              onClick={openCreateForm}
              className="text-lime-400 font-semibold mt-5"
            >
              + Create New Plan
            </button>
          )}

        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">

          {plans.map((plan) => (
            <div
              key={plan._id}
              className="bg-neutral-900 border border-white/10
              hover:border-lime-400/30 rounded-2xl
              p-6 flex flex-col transition"
            >

              {/* Card Header */}

              <div className="flex items-center justify-between
              gap-3 mb-5">

                <div className="flex items-center gap-2
                text-neutral-400 text-sm">

                  <CalendarDays size={17} />

                  {plan.duration}{" "}
                  {plan.duration === 1 ? "Month" : "Months"}

                </div>

                <span className={`text-xs px-3 py-1 rounded-full ${
                  plan.isActive
                    ? "bg-lime-400/10 text-lime-400"
                    : "bg-red-500/10 text-red-400"
                }`}>
                  {plan.isActive ? "Active" : "Inactive"}
                </span>

              </div>

              {/* Plan Details */}

              <h2 className="text-xl font-bold">
                {plan.name}
              </h2>

              <div className="mt-4">
                <h3 className="text-3xl font-bold text-lime-400">
                  {formatPrice(plan.price)}
                </h3>

                <p className="text-neutral-500 text-xs mt-2">
                  Total package price
                </p>
              </div>

              {plan.description && (
                <p className="text-neutral-400 text-sm mt-4
                break-words">
                  {plan.description}
                </p>
              )}

              <div className="border-t border-white/10 my-6" />

              {/* Facilities */}

              <div className="space-y-4 flex-1">

                {facilities.map((facility) => {
                  const included = plan.features?.[facility.key];

                  return (
                    <div
                      key={facility.key}
                      className={`flex items-center gap-3 text-sm ${
                        included
                          ? "text-neutral-200"
                          : "text-neutral-600"
                      }`}
                    >

                      {included ? (
                        <Check size={18} className="text-lime-400" />
                      ) : (
                        <X size={18} />
                      )}

                      {facility.label}

                    </div>
                  );
                })}

              </div>

              {/* Owner Actions */}

              {isOwner && (
                <div className="border-t border-white/10
                mt-6 pt-5 flex items-center justify-between gap-3">

                  <button
                    onClick={() => openEditForm(plan)}
                    className="flex items-center gap-2
                    text-sm text-neutral-300 hover:text-lime-400"
                  >
                    <Pencil size={16} />
                    Edit Plan
                  </button>

                  <button
                    onClick={() => handleStatusChange(plan)}
                    disabled={updatingId === plan._id}
                    className={`text-sm disabled:opacity-50 ${
                      plan.isActive
                        ? "text-red-400"
                        : "text-lime-400"
                    }`}
                  >
                    {updatingId === plan._id
                      ? "Updating..."
                      : plan.isActive
                      ? "Deactivate"
                      : "Activate"}
                  </button>

                </div>
              )}

            </div>
          ))}

        </div>
      )}

      {formOpen && isOwner && (
        <PlanForm
          plan={editingPlan}
          onClose={() => setFormOpen(false)}
          onSuccess={handleSuccess}
        />
      )}

    </div>
  );
}

export default Plans;