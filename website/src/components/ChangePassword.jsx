import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function ChangePassword() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(form.newPassword).length > 72) {
      setError("Password must not exceed 72 bytes.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (form.currentPassword === form.newPassword) {
      setError("New password must be different.");
      return;
    }

    const loginPath =
      user?.role === "member"
        ? "/member/login"
        : "/admin/login";

    setSaving(true);

    try {
      await api.patch("/auth/change-password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      setChanged(true);

      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to change password."
      );

      setSaving(false);
      return;
    }

    try {
      await logout();

      navigate(loginPath, {
        replace: true,
      });

    } catch {
      window.location.replace(loginPath);

    } finally {
      setSaving(false);
    }
  };

  const fields = [
    {
      name: "currentPassword",
      label: "Current Password",
      autoComplete: "current-password",
    },
    {
      name: "newPassword",
      label: "New Password",
      autoComplete: "new-password",
    },
    {
      name: "confirmPassword",
      label: "Confirm New Password",
      autoComplete: "new-password",
    },
  ];

  return (
    <section className="bg-neutral-900 border
    border-white/10 rounded-2xl p-6 space-y-6">

      {/* Heading */}

      <div className="flex items-center gap-4">

        <div className="bg-lime-400/10 rounded-xl p-3">

          <LockKeyhole
            size={25}
            className="text-lime-400"
          />

        </div>

        <div>

          <h2 className="text-xl font-bold">
            Change Password
          </h2>

          <p className="text-neutral-400 text-sm mt-1">
            Keep your account secure.
          </p>

        </div>

      </div>

      {/* Error Message */}

      {error && (
        <p
          role="alert"
          className="bg-red-500/10 text-red-400
          rounded-lg p-4 text-sm"
        >
          {error}
        </p>
      )}

      {changed && (
        <p
          role="status"
          className="bg-lime-400/10 text-lime-400
          rounded-lg p-4 text-sm"
        >
          Password changed successfully. Please login again.
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {fields.map((field) => (

          <label
            key={field.name}
            className="block space-y-2"
          >

            <span className="text-sm text-neutral-400">
              {field.label}
            </span>

            <input
              type={showPassword ? "text" : "password"}
              name={field.name}
              value={form[field.name]}
              onChange={handleChange}
              autoComplete={field.autoComplete}
              required
              disabled={saving || changed}
              className="w-full bg-neutral-950 border
              border-white/10 rounded-lg px-4 py-3
              outline-none focus:border-lime-400"
            />

          </label>

        ))}

        {/* Show Password */}

        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-pressed={showPassword}
          className="flex items-center gap-2
          text-sm text-neutral-400 hover:text-white"
        >

          {showPassword
            ? <EyeOff size={18} />
            : <Eye size={18} />
          }

          {showPassword
            ? "Hide Passwords"
            : "Show Passwords"
          }

        </button>

        {/* Security Information */}

        <div className="bg-neutral-950 rounded-xl
        border border-white/5 p-4 flex gap-3">

          <ShieldCheck
            size={22}
            className="text-lime-400 shrink-0"
          />

          <div>

            <p className="font-medium text-sm">
              Account Security
            </p>

            <p className="text-neutral-500
            text-xs mt-2 leading-relaxed">

              Use at least 8 characters. Changing your
              password will invalidate existing login
              sessions. You will need to sign in again.

            </p>

          </div>

        </div>

        <button
          type="submit"
          disabled={saving || changed}
          className="bg-lime-400 text-black font-bold
          px-6 py-3 rounded-lg hover:bg-lime-300
          disabled:opacity-50 w-full sm:w-auto"
        >

          {saving ? "Updating..." : "Update Password"}

        </button>

      </form>

    </section>
  );
}

export default ChangePassword;