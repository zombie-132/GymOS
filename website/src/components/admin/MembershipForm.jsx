import { useState, useEffect } from "react";
import { X, LoaderCircle, Search } from "lucide-react";
import api from "../../services/api";

const inputClass =
  "w-full bg-neutral-950 border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-lime-400";

const getToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const calculateExpiry = (startDate, duration) => {
  if (!startDate || !duration) return "";

  const date = new Date(`${startDate}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) return "";

  const originalDay = date.getUTCDate();

  date.setUTCDate(1);

  date.setUTCMonth(date.getUTCMonth() + duration);

  const lastDay = new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();

  date.setUTCDate(Math.min(originalDay, lastDay));

  date.setUTCDate(date.getUTCDate() - 1);

  return date.toISOString().slice(0, 10);
};

const formatPrice = (price) =>
  Number(price).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

function MembershipForm({ onClose, onSuccess }) {
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);

  const [memberSearch, setMemberSearch] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);

  const [form, setForm] = useState({
    planId: "",
    startDate: getToday(),
    discount: "",
  });

  const [loadingMembers, setLoadingMembers] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [memberError, setMemberError] = useState("");

  // Fetch active membership plans

  useEffect(() => {
    const controller = new AbortController();

    const fetchPlans = async () => {
      try {
        const response = await api.get("/plans", {
          params: { status: "active" },
          signal: controller.signal,
        });

        setPlans(response.data.data);

      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.message ||
          "Unable to load membership plans."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingPlans(false);
        }
      }
    };

    fetchPlans();

    return () => controller.abort();
  }, []);

  // Search active registered members

  useEffect(() => {
    if (selectedMember) return;

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoadingMembers(true);
      setMemberError("");

      try {
        const response = await api.get("/members", {
          params: {
            search: memberSearch,
            status: "active",
            limit: 20,
          },
          signal: controller.signal,
        });

        setMembers(response.data.data);

      } catch (err) {
        if (controller.signal.aborted) return;

        setMembers([]);

        setMemberError(
          err.response?.data?.message ||
          "Unable to load members."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingMembers(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [memberSearch, selectedMember]);

  // Selected plan details

  const selectedPlan = plans.find(
    (plan) => plan._id === form.planId
  );

  const originalPrice = selectedPlan?.price || 0;

  const discount = Number(form.discount || 0);

  const validDiscount =
    Number.isFinite(discount) &&
    discount >= 0 &&
    discount < originalPrice;

  const finalPrice = validDiscount
    ? (
        Math.round(originalPrice * 100) -
        Math.round(discount * 100)
      ) / 100
    : 0;

  const expiryDate = calculateExpiry(
    form.startDate,
    selectedPlan?.duration
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Assign membership

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!selectedMember) {
      setError("Please select a member.");
      return;
    }

    if (!selectedPlan) {
      setError("Please select a membership plan.");
      return;
    }

    if (!form.startDate || form.startDate < getToday()) {
      setError("Please select a valid start date.");
      return;
    }

    if (!validDiscount || finalPrice <= 0) {
      setError("Discount must be less than plan price.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/memberships", {
        memberId: selectedMember._id,
        planId: form.planId,
        startDate: form.startDate,
        discount,
      });

      onSuccess();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to assign membership."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/70
    backdrop-blur-sm flex items-center justify-center p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="membership-form-title"
        className="w-full max-w-2xl max-h-[90dvh]
        overflow-y-auto bg-neutral-900 border
        border-white/10 rounded-2xl"
      >

        {/* Header */}

        <div className="sticky top-0 z-10 bg-neutral-900
        border-b border-white/10 p-6 flex
        items-center justify-between">

          <div>
            <h2
              id="membership-form-title"
              className="text-2xl font-bold"
            >
              Assign Membership
            </h2>

            <p className="text-neutral-400 text-sm mt-1">
              Select a member and configure their membership.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
            className="text-neutral-400 hover:text-white"
          >
            <X size={24} />
          </button>

        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">

          {error && (
            <p role="alert" className="bg-red-500/10 border
            border-red-500/20 text-red-400 rounded-lg p-4">
              {error}
            </p>
          )}

          {/* Member Selection */}

          <div>
            <label className="block text-sm font-medium mb-3">
              Select Member *
            </label>

            {selectedMember ? (
              <div className="flex items-center justify-between
              bg-lime-400/5 border border-lime-400/30
              rounded-lg p-4">

                <div>
                  <p className="font-semibold">
                    {selectedMember.name}
                  </p>

                  <p className="text-neutral-400 text-xs mt-1">
                    {selectedMember.phone}
                    {" · "}
                    {selectedMember.memberId}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setSelectedMember(null)}
                  className="text-lime-400 text-sm"
                >
                  Change
                </button>

              </div>
            ) : (
              <div>

                <div className="flex items-center gap-3
                bg-neutral-950 border border-white/10
                rounded-lg px-4">

                  <Search size={19} className="text-neutral-500" />

                  <input
                    value={memberSearch}
                    onChange={(e) =>
                      setMemberSearch(e.target.value)
                    }
                    placeholder="Search name, phone or member ID"
                    className="w-full bg-transparent
                    outline-none py-3 text-sm"
                  />

                </div>

                <div className="mt-2 max-h-44 overflow-y-auto
                border border-white/10 rounded-lg">

                  {loadingMembers ? (
                    <p className="p-4 text-neutral-500 text-sm">
                      Searching members...
                    </p>
                  ) : memberError ? (
                    <p className="p-4 text-red-400 text-sm">
                      {memberError}
                    </p>
                  ) : members.length === 0 ? (
                    <p className="p-4 text-neutral-500 text-sm">
                      No active members found.
                    </p>
                  ) : (
                    members.map((member) => (
                      <button
                        key={member._id}
                        type="button"
                        onClick={() => setSelectedMember(member)}
                        className="w-full text-left px-4 py-3
                        border-b border-white/5 hover:bg-white/5"
                      >
                        <p className="font-medium text-sm">
                          {member.name}
                        </p>

                        <p className="text-xs text-neutral-500 mt-1">
                          {member.phone}
                          {" · "}
                          {member.memberId}
                        </p>
                      </button>
                    ))
                  )}

                </div>
              </div>
            )}
          </div>

          {/* Plan Selection */}

          <label className="block">
            <span className="block text-sm font-medium mb-3">
              Membership Plan *
            </span>

            <select
              name="planId"
              value={form.planId}
              onChange={handleChange}
              required
              disabled={loadingPlans || saving}
              className={inputClass}
            >

              <option value="">
                {loadingPlans
                  ? "Loading plans..."
                  : "Select a membership plan"}
              </option>

              {plans.map((plan) => (
                <option key={plan._id} value={plan._id}>
                  {plan.name} — {plan.duration} Month(s)
                  {" — "}
                  {formatPrice(plan.price)}
                </option>
              ))}

            </select>

            {!loadingPlans && plans.length === 0 && (
              <p className="text-orange-400 text-xs mt-2">
                No active plans available. Create a plan first.
              </p>
            )}

          </label>

          {/* Membership Dates */}

          <div className="grid sm:grid-cols-2 gap-4">

            <label className="block">
              <span className="block text-sm mb-2">
                Start Date *
              </span>

              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                min={getToday()}
                required
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="block text-sm mb-2">
                Expiry Date
              </span>

              <input
                type="date"
                value={expiryDate}
                readOnly
                className={`${inputClass} text-neutral-400`}
              />
            </label>

          </div>

          {/* Discount */}

          <label className="block">
            <span className="block text-sm mb-2">
              Discount Amount (₹)
            </span>

            <input
              type="number"
              name="discount"
              value={form.discount}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="0"
              className={inputClass}
            />
          </label>

          {/* Price Summary */}

          <div className="bg-neutral-950 border
          border-white/10 rounded-xl p-5 space-y-4">

            <h3 className="font-semibold">
              Payment Summary
            </h3>

            <div className="flex justify-between text-sm">
              <span className="text-neutral-400">
                Package Price
              </span>

              <span>{formatPrice(originalPrice)}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-neutral-400">
                Discount
              </span>

              <span className="text-lime-400">
                - {formatPrice(discount)}
              </span>
            </div>

            <div className="border-t border-white/10 pt-4">

              <p className="text-neutral-400 text-sm">
                Final Payable Amount
              </p>

              <h3 className="text-3xl font-bold
              text-lime-400 mt-2">
                {validDiscount && finalPrice > 0
                  ? formatPrice(finalPrice)
                  : "—"}
              </h3>

            </div>

            {selectedPlan && !validDiscount && (
              <p className="text-red-400 text-xs">
                Discount must be less than package price.
              </p>
            )}

            <p className="text-orange-400 text-xs">
              Membership will remain pending until payment
              is completed.
            </p>

          </div>

          {/* Buttons */}

          <div className="flex justify-end gap-3">

            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="px-5 py-3 border border-white/10
              rounded-lg hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                saving ||
                loadingPlans ||
                !selectedMember ||
                !selectedPlan ||
                !validDiscount ||
                finalPrice <= 0
              }
              className="bg-lime-400 text-black font-bold
              px-5 py-3 rounded-lg flex items-center gap-2
              hover:bg-lime-300 disabled:opacity-50"
            >

              {saving && (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              )}

              {saving ? "Assigning..." : "Assign Membership"}

            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

export default MembershipForm;