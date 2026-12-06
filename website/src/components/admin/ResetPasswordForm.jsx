import { useState } from "react";
import { X, Eye, EyeOff, KeyRound } from "lucide-react";

import api from "../../services/api";

function ResetPasswordForm({ staff, onClose, onSuccess }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSaving(true);

    try {
      await api.patch(`/staff/${staff._id}/password`, {
        password,
      });

      setPassword("");
      setConfirmPassword("");

      onSuccess("Staff password reset successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to reset password."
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
        className="w-full max-w-md bg-neutral-900
        border border-white/10 rounded-2xl p-6 space-y-5"
      >

        <div className="flex justify-between items-center">

          <h2 className="text-xl font-bold">
            Reset Password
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

        <div className="bg-neutral-950 border
        border-white/10 rounded-lg p-4">

          <p className="font-semibold">
            {staff.name}
          </p>

          <p className="text-neutral-400 text-sm mt-1">
            {staff.email}
          </p>

        </div>

        {error && (
          <p role="alert" className="bg-red-500/10
          text-red-400 text-sm rounded-lg p-3">
            {error}
          </p>
        )}

        <div>

          <label className="block text-sm mb-2">
            New Password
          </label>

          <div className="relative">

            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              className="w-full bg-neutral-950 border
              border-white/10 rounded-lg px-4 py-3 pr-12
              outline-none focus:border-lime-400"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
              className="absolute right-4 top-3
              text-neutral-400"
            >
              {showPassword
                ? <EyeOff size={20} />
                : <Eye size={20} />}
            </button>

          </div>

        </div>

        <div>

          <label className="block text-sm mb-2">
            Confirm Password
          </label>

          <input
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            className="w-full bg-neutral-950 border
            border-white/10 rounded-lg px-4 py-3
            outline-none focus:border-lime-400"
          />

        </div>

        <p className="text-orange-400 text-xs leading-relaxed">
          The old password will no longer work for new logins.
          Existing sessions may remain active until they expire.
        </p>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-lime-400 text-black
          font-bold rounded-lg py-3 flex
          items-center justify-center gap-2
          disabled:opacity-40"
        >
          <KeyRound size={18} />

          {saving ? "Resetting..." : "Reset Password"}
        </button>

      </form>

    </div>
  );
}

export default ResetPasswordForm;