import { useState } from "react";
import { X, UserPlus, Eye, EyeOff } from "lucide-react";

import api from "../../services/api";

function EnableAccountForm({ member, onClose, onSuccess }) {
  const [email, setEmail] = useState(member.email || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");

    try {
      await api.post(
        `/members/${member._id}/enable-account`,
        {
          email,
          password,
        }
      );

      setPassword("");

      onSuccess("Member portal account created successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create member account."
      );

    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100]
    bg-black/80 backdrop-blur-sm flex
    items-center justify-center p-4">

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-neutral-900
        border border-white/10 rounded-2xl p-6 space-y-5"
      >

        <div className="flex justify-between items-center">

          <h2 className="text-xl font-bold">
            Enable Member Portal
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

        <div className="bg-neutral-950 border border-white/10
        rounded-lg p-4">

          <p className="font-semibold">
            {member.name}
          </p>

          <p className="text-neutral-400 text-sm mt-1">
            {member.memberId}
          </p>

        </div>

        {error && (
          <p role="alert" className="bg-red-500/10
          text-red-400 text-sm p-3 rounded-lg">
            {error}
          </p>
        )}

        <div>

          <label className="block text-sm mb-2">
            Login Email
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            maxLength={254}
            className="w-full bg-neutral-950 border
            border-white/10 rounded-lg px-4 py-3
            outline-none focus:border-lime-400"
          />

        </div>

        <div>

          <label className="block text-sm mb-2">
            Initial Password
          </label>

          <div className="relative">

            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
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
                ? <EyeOff size={19} />
                : <Eye size={19} />}
            </button>

          </div>

        </div>

        <p className="text-neutral-500 text-xs leading-relaxed">
          Share the login credentials privately with the member.
          Enabling portal access does not activate a paid membership.
        </p>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-lime-400 text-black
          font-bold rounded-lg py-3 flex
          items-center justify-center gap-2
          disabled:opacity-50"
        >
          <UserPlus size={19} />

          {saving ? "Creating Account..." : "Enable Account"}

        </button>

      </form>

    </div>
  );
}

export default EnableAccountForm;