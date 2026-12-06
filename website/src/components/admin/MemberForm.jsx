import { useState } from "react";
import { X, LoaderCircle } from "lucide-react";
import api from "../../services/api";

const inputClass =
  "w-full bg-neutral-950 border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-lime-400";

function MemberForm({ member, onClose, onSuccess }) {
  const [form, setForm] = useState({
    name: member?.name || "",
    phone: member?.phone || "",
    email: member?.email || "",
    gender: member?.gender || "",
    dateOfBirth: member?.dateOfBirth?.slice(0, 10) || "",
    address: member?.address || "",
    whatsappConsent: member?.whatsappConsent || false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    const payload = {
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      gender: form.gender || null,
      dateOfBirth: form.dateOfBirth || null,
    };

    try {
      if (member) {
        await api.patch(`/members/${member._id}`, payload);
      } else {
        await api.post("/members", payload);
      }

      onSuccess();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save member."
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
        aria-labelledby="member-form-title"
        className="w-full max-w-2xl max-h-[90dvh]
        overflow-y-auto bg-neutral-900 border
        border-white/10 rounded-2xl"
      >

        <div className="sticky top-0 bg-neutral-900
        border-b border-white/10 p-6 flex
        items-center justify-between">

          <div>
            <h2
              id="member-form-title"
              className="text-2xl font-bold"
            >
              {member ? "Edit Member" : "Register Member"}
            </h2>

            <p className="text-neutral-400 text-sm mt-1">
              Enter member information below.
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

        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {error && (
            <p
              role="alert"
              className="bg-red-500/10 border
              border-red-500/20 text-red-400 p-3 rounded-lg"
            >
              {error}
            </p>
          )}

          <div className="grid sm:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm mb-2">
                Full Name *
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter full name"
                maxLength={100}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                Phone Number *
              </label>

              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                placeholder="10-digit mobile number"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                Email Address
              </label>

              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                Gender
              </label>

              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2">
                Date of Birth
              </label>

              <input
                name="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={handleChange}
                max={new Date().toISOString().slice(0, 10)}
                className={inputClass}
              />
            </div>

          </div>

          <div>
            <label className="block text-sm mb-2">
              Address
            </label>

            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={3}
              maxLength={500}
              placeholder="Enter address"
              className={inputClass}
            />
          </div>

          <label className="flex items-start gap-3
          bg-neutral-950 border border-white/10
          rounded-lg p-4 cursor-pointer">

            <input
              type="checkbox"
              name="whatsappConsent"
              checked={form.whatsappConsent}
              onChange={handleChange}
              className="accent-lime-400 mt-1"
            />

            <div>
              <p className="text-sm font-medium">
                WhatsApp Communication Consent
              </p>

              <p className="text-neutral-500 text-xs mt-1">
                Member agrees to receive payment receipts
                and membership reminders on WhatsApp.
              </p>
            </div>

          </label>

          <div className="flex justify-end gap-3 pt-4">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="border border-white/10
              px-6 py-3 rounded-lg hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="bg-lime-400 text-black font-bold
              px-6 py-3 rounded-lg flex items-center
              gap-2 hover:bg-lime-300 disabled:opacity-50"
            >
              {loading && (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              )}

              {loading
                ? "Saving..."
                : member
                ? "Save Changes"
                : "Register Member"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

export default MemberForm;