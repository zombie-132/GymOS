import { useState } from "react";
import { X, Eye, EyeOff } from "lucide-react";

import api from "../../services/api";

const inputClass =
  "w-full bg-neutral-950 border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-lime-400 text-sm";

function StaffForm({ staff, onClose, onSuccess }) {
  const isEditing = Boolean(staff);

  const [form, setForm] = useState({
    name: staff?.name || "",
    email: staff?.email || "",
    role: staff?.role || "receptionist",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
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
        await api.patch(`/staff/${staff._id}`, {
          name: form.name,
          role: form.role,
        });

        onSuccess("Staff details updated successfully.");

      } else {
        await api.post("/staff", {
          name: form.name,
          email: form.email,
          role: form.role,
          password: form.password,
        });

        onSuccess("Staff account created successfully.");
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save staff account."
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
        className="w-full max-w-lg max-h-[90dvh]
        overflow-y-auto bg-neutral-900 border
        border-white/10 rounded-2xl p-6 space-y-5"
      >

        <div className="flex justify-between items-center">

          <h2 className="text-xl font-bold">
            {isEditing ? "Edit Staff" : "Add Staff Member"}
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

        <div>
          <label className="block text-sm mb-2">
            Full Name *
          </label>

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className={inputClass}
            maxLength={100}
            required
          />
        </div>

        <div>
          <label className="block text-sm mb-2">
            Email Address *
          </label>

          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className={`${inputClass} disabled:opacity-50`}
            disabled={isEditing}
            maxLength={254}
            required
          />

          {isEditing && (
            <p className="text-neutral-500 text-xs mt-2">
              Login email cannot be changed here.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-2">
            Staff Role *
          </label>

          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="receptionist">
              Receptionist
            </option>

            <option value="trainer">
              Trainer
            </option>
          </select>
        </div>

        {/* Role permissions */}

        <div className="bg-neutral-950 border
        border-white/10 rounded-lg p-4">

          <p className="text-lime-400 text-sm font-semibold">
            Role Permissions
          </p>

          <ul className="text-neutral-400 text-sm
          space-y-2 mt-3 list-disc pl-5">

            {form.role === "receptionist" ? (
              <>
                <li>Manage members and memberships</li>
                <li>Record payments and view receipts</li>
                <li>Manage enquiries and notifications</li>
                <li>Record attendance</li>
              </>
            ) : (
              <>
                <li>View attendance records</li>
                <li>Manual member check-in</li>
                <li>Manual member check-out</li>
              </>
            )}

          </ul>

          <p className="text-neutral-500 text-xs mt-3">
            Financial reports and staff management
            remain restricted to the owner.
          </p>

        </div>

        {!isEditing && (
          <div>

            <label className="block text-sm mb-2">
              Initial Password *
            </label>

            <div className="relative">

              <input
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                className={`${inputClass} pr-12`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                className="absolute right-4 top-3
                text-neutral-400"
              >
                {showPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />}
              </button>

            </div>

            <p className="text-neutral-500 text-xs mt-2">
              Minimum 8 characters. Use a strong,
              unique password.
            </p>

          </div>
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
            ? "Update Staff"
            : "Create Staff Account"}
        </button>

      </form>

    </div>
  );
}

export default StaffForm;