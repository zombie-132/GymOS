import { useState } from "react";
import { X, LoaderCircle } from "lucide-react";
import api from "../../services/api";

const facilities = [
  { key: "weightTraining", label: "Weight Training" },
  { key: "cardio", label: "Cardio" },
  { key: "personalTrainer", label: "Personal Trainer" },
  { key: "dietGuidance", label: "Diet Guidance" },
];

const inputClass =
  "w-full bg-neutral-950 border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-lime-400";

function PlanForm({ plan, onClose, onSuccess }) {
  const [form, setForm] = useState({
    name: plan?.name || "",
    description: plan?.description || "",
    duration: plan?.duration || 1,
    price: plan?.price ?? "",
    features: {
      weightTraining: plan?.features?.weightTraining ?? true,
      cardio: plan?.features?.cardio ?? false,
      personalTrainer: plan?.features?.personalTrainer ?? false,
      dietGuidance: plan?.features?.dietGuidance ?? false,
    },
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const toggleFeature = (key) => {
    setForm((prev) => ({
      ...prev,
      features: {
        ...prev.features,
        [key]: !prev.features[key],
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Plan name is required.");
      return;
    }

    if (!Object.values(form.features).some(Boolean)) {
      setError("Select at least one facility.");
      return;
    }

    const price = Number(form.price);

    if (!Number.isFinite(price) || price <= 0 || price > 1000000) {
      setError("Enter a valid plan price.");
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      duration: Number(form.duration),
      price,
    };

    setLoading(true);

    try {
      if (plan) {
        await api.patch(`/plans/${plan._id}`, payload);
      } else {
        await api.post("/plans", payload);
      }

      onSuccess();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save plan."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/70
    backdrop-blur-sm flex items-center justify-center p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-form-title"
        className="w-full max-w-xl max-h-[90dvh]
        overflow-y-auto bg-neutral-900 border
        border-white/10 rounded-2xl"
      >

        {/* Header */}

        <div className="sticky top-0 bg-neutral-900
        border-b border-white/10 p-6 flex
        items-center justify-between">

          <div>
            <h2 id="plan-form-title" className="text-2xl font-bold">
              {plan ? "Edit Plan" : "Create Plan"}
            </h2>

            <p className="text-neutral-400 text-sm mt-1">
              Configure membership pricing and facilities.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close form"
            className="text-neutral-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}

        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {error && (
            <p role="alert" className="bg-red-500/10 border
            border-red-500/20 text-red-400 p-3 rounded-lg">
              {error}
            </p>
          )}

          <label className="block">
            <span className="block text-sm mb-2">Plan Name *</span>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Complete Fitness"
              maxLength={100}
              required
              className={inputClass}
            />
          </label>

          <div className="grid sm:grid-cols-2 gap-4">

            <label className="block">
              <span className="block text-sm mb-2">Duration *</span>

              <select
                name="duration"
                value={form.duration}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="1">1 Month</option>
                <option value="3">3 Months</option>
                <option value="6">6 Months</option>
                <option value="12">12 Months</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-sm mb-2">Total Price (₹) *</span>

              <input
                name="price"
                type="number"
                min="1"
                max="1000000"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter price"
                required
                className={inputClass}
              />
            </label>

          </div>

          <label className="block">
            <span className="block text-sm mb-2">Description</span>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              maxLength={1000}
              placeholder="Describe this membership package"
              className={inputClass}
            />
          </label>

          {/* Facilities */}

          <div>
            <p className="font-semibold mb-4">
              Included Facilities
            </p>

            <div className="grid sm:grid-cols-2 gap-3">

              {facilities.map((facility) => (
                <label
                  key={facility.key}
                  className={`flex items-center gap-3 p-4
                  border rounded-lg cursor-pointer transition ${
                    form.features[facility.key]
                      ? "border-lime-400/40 bg-lime-400/5"
                      : "border-white/10 bg-neutral-950"
                  }`}
                >

                  <input
                    type="checkbox"
                    checked={form.features[facility.key]}
                    onChange={() => toggleFeature(facility.key)}
                    className="accent-lime-400 w-4 h-4"
                  />

                  <span className="text-sm">
                    {facility.label}
                  </span>

                </label>
              ))}

            </div>
          </div>

          {/* Submit Buttons */}

          <div className="flex justify-end gap-3 pt-4">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="border border-white/10
              rounded-lg px-5 py-3 hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="bg-lime-400 text-black font-bold
              px-5 py-3 rounded-lg flex items-center
              gap-2 hover:bg-lime-300 disabled:opacity-50"
            >
              {loading && (
                <LoaderCircle size={18} className="animate-spin" />
              )}

              {loading
                ? "Saving..."
                : plan
                ? "Save Changes"
                : "Create Plan"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

export default PlanForm;