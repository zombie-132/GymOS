import { useState } from "react";
import { X } from "lucide-react";

import api from "../../services/api";

const inputClass =
  "w-full bg-neutral-950 border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-lime-400 text-sm";

const formatFollowUp = (date) =>
  date
    ? new Date(new Date(date).getTime() + 330 * 60000)
        .toISOString()
        .slice(0, 16)
    : "";

function EnquiryForm({ enquiry, onClose, onSuccess }) {
  const isEditing = Boolean(enquiry);

  const [form, setForm] = useState({
    name: enquiry?.name || "",
    phone: enquiry?.phone || "",
    email: enquiry?.email || "",
    fitnessGoal: enquiry?.fitnessGoal || "",
    interestedPlan: enquiry?.interestedPlan || "",
    duration: enquiry?.duration || "",
    source: enquiry?.source || "walk_in",
    message: enquiry?.message || "",
    status: enquiry?.status || "new",
    notes: enquiry?.notes || "",
    followUpDate: formatFollowUp(enquiry?.followUpDate),
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");

    try {
      if (isEditing) {
        await api.patch(`/enquiries/${enquiry._id}`, {
          status: form.status,
          notes: form.notes,

          followUpDate: form.followUpDate
            ? new Date(
                `${form.followUpDate}:00+05:30`
              ).toISOString()
            : null,
        });

        onSuccess("Enquiry updated successfully.");

      } else {
        await api.post("/enquiries", {
          name: form.name,
          phone: form.phone,
          email: form.email,
          fitnessGoal: form.fitnessGoal,
          interestedPlan: form.interestedPlan,
          duration: form.duration
            ? Number(form.duration)
            : null,
          source: form.source,
          message: form.message,
        });

        onSuccess("Enquiry registered successfully.");
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save enquiry."
      );

    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/80
    backdrop-blur-sm flex items-center justify-center p-4">

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl max-h-[90dvh]
        overflow-y-auto bg-neutral-900 border
        border-white/10 rounded-2xl p-6 space-y-5"
      >

        <div className="flex justify-between items-center">

          <h2 className="text-xl font-bold">
            {isEditing ? "Update Enquiry" : "Add Enquiry"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X size={24} />
          </button>

        </div>

        {error && (
          <p role="alert" className="bg-red-500/10
          text-red-400 rounded-lg p-3 text-sm">
            {error}
          </p>
        )}

        {!isEditing ? (
          <>

            <div className="grid sm:grid-cols-2 gap-4">

              <div>
                <label className="block text-sm mb-2">
                  Full Name *
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  maxLength={100}
                />
              </div>

              <div>
                <label className="block text-sm mb-2">
                  Mobile Number *
                </label>

                <input
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  className={inputClass}
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  required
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
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm mb-2">
                  Fitness Goal
                </label>

                <select
                  name="fitnessGoal"
                  value={form.fitnessGoal}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select goal</option>
                  <option>Weight Loss</option>
                  <option>Muscle Gain</option>
                  <option>General Fitness</option>
                  <option>Strength Training</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2">
                  Interested Package
                </label>

                <select
                  name="interestedPlan"
                  value={form.interestedPlan}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Not decided</option>
                  <option>Weight Training</option>
                  <option>Weight Training + Cardio</option>
                  <option>Personal Training</option>
                  <option>Diet Guidance</option>
                  <option>Complete Fitness Package</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2">
                  Membership Duration
                </label>

                <select
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Not decided</option>
                  <option value="1">1 Month</option>
                  <option value="3">3 Months</option>
                  <option value="6">6 Months</option>
                  <option value="12">12 Months</option>
                </select>
              </div>

            </div>

            <div>
              <label className="block text-sm mb-2">
                Enquiry Source
              </label>

              <select
                name="source"
                value={form.source}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="walk_in">Walk-in</option>
                <option value="phone">Phone Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="referral">Referral</option>
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2">
                Additional Message
              </label>

              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                className={inputClass}
                rows={3}
                maxLength={1000}
              />
            </div>

          </>
        ) : (
          <>

            <div className="bg-neutral-950 border
            border-white/10 rounded-lg p-4">

              <p className="font-semibold">{enquiry.name}</p>

              <p className="text-neutral-400 text-sm mt-1">
                {enquiry.phone}
              </p>

              <p className="text-neutral-400 text-sm mt-3">
                {enquiry.fitnessGoal || "Goal not specified"}
              </p>

            </div>

            <div>
              <label className="block text-sm mb-2">
                Enquiry Status
              </label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="interested">Interested</option>
                <option value="not_interested">
                  Not Interested
                </option>
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2">
                Next Follow-up (IST)
              </label>

              <input
                type="datetime-local"
                name="followUpDate"
                value={form.followUpDate}
                onChange={handleChange}
                disabled={form.status === "not_interested"}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                Follow-up Notes
              </label>

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={4}
                maxLength={2000}
                className={inputClass}
                placeholder="Customer requirements, discussion..."
              />
            </div>

          </>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-lime-400 text-black
          font-bold rounded-lg py-3 disabled:opacity-40"
        >
          {saving
            ? "Saving..."
            : isEditing
            ? "Update Enquiry"
            : "Register Enquiry"}
        </button>

      </form>
    </div>
  );
}

export default EnquiryForm;