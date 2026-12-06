import { useEffect, useState } from "react";

import {
  Building2,
  Save,
  Palette,
  ShieldCheck,
  Image,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useGym } from "../../context/GymContext";
import ChangePassword from "../../components/ChangePassword";

const inputStyle =
  "w-full bg-neutral-950 border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-lime-400 text-sm";

function Settings() {
  const { user } = useAuth();
  const { refreshGym } = useGym();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    logo: "/optimum-logo.png",
    primaryColor: "#a3e635",
  });

  const [slug, setSlug] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load gym settings

  useEffect(() => {
    if (user?.role !== "owner") return;

    const controller = new AbortController();

    const fetchSettings = async () => {
      try {
        const response = await api.get("/settings", {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const gym = response.data.data;

        setForm({
          name: gym.name || "",
          email: gym.email || "",
          phone: gym.phone || "",
          address: gym.address || "",
          logo: gym.logo || "/optimum-logo.png",
          primaryColor: gym.primaryColor || "#a3e635",
        });

        setSlug(gym.slug || "");

      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.message ||
          "Unable to load gym settings."
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSettings();

    return () => controller.abort();

  }, [user?.role]);

  // Handle form changes

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccess("");
  };

  // Save settings

  const handleSubmit = async (e) => {
  e.preventDefault();

  setSaving(true);
  setError("");
  setSuccess("");

  try {
    const response = await api.patch("/settings", form);

    await refreshGym();

    setSuccess(response.data.message);

  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Unable to save gym settings."
    );

  } finally {
    setSaving(false);
  }
};

  // Owner-only access

  if (user?.role !== "owner") {
    return (
      <p className="text-red-400">
        Only the gym owner can access settings.
      </p>
    );
  }

  if (loading) {
    return (
      <p className="text-neutral-500 py-20 text-center">
        Loading gym settings...
      </p>
    );
  }

  return (
    <div className="space-y-7 max-w-5xl">

      {/* Heading */}

      <div>

        <p className="text-lime-400 text-xs tracking-widest">
          GYM CONFIGURATION
        </p>

        <h1 className="text-3xl font-bold mt-2">
          Settings
        </h1>

        <p className="text-neutral-400 mt-2 text-sm">
          Manage your gym information and branding.
        </p>

      </div>

      {/* Messages */}

      {error && (
        <p
          role="alert"
          className="bg-red-500/10 text-red-400
          border border-red-500/20 p-4 rounded-lg"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          className="bg-lime-400/10 text-lime-400
          border border-lime-400/20 p-4 rounded-lg"
        >
          {success}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* Gym Information */}

        <section className="bg-neutral-900 border
        border-white/10 rounded-xl p-6 space-y-6">

          <div className="flex items-center gap-3">

            <Building2
              className="text-lime-400"
              size={24}
            />

            <h2 className="text-lg font-bold">
              Gym Information
            </h2>

          </div>

          <div className="grid grid-cols-1
          md:grid-cols-2 gap-5">

            <label className="space-y-2 block">

              <span className="text-sm text-neutral-400">
                Gym Name
              </span>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                maxLength={100}
                required
                className={inputStyle}
              />

            </label>

            <label className="space-y-2 block">

              <span className="text-sm text-neutral-400">
                Email Address
              </span>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                className={inputStyle}
              />

            </label>

            <label className="space-y-2 block">

              <span className="text-sm text-neutral-400">
                Contact Number
              </span>

              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                maxLength={10}
                pattern="[6-9][0-9]{9}"
                required
                className={inputStyle}
              />

            </label>

            <label className="space-y-2 block">

              <span className="text-sm text-neutral-400">
                Gym Slug
              </span>

              <input
                value={slug}
                readOnly
                className={`${inputStyle} opacity-50`}
              />

            </label>

          </div>

          <label className="space-y-2 block">

            <span className="text-sm text-neutral-400">
              Gym Address
            </span>

            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={4}
              maxLength={500}
              required
              className={inputStyle}
            />

          </label>

        </section>

        {/* Branding */}

        <section className="bg-neutral-900 border
        border-white/10 rounded-xl p-6 space-y-6">

          <div className="flex items-center gap-3">

            <Palette
              size={24}
              className="text-lime-400"
            />

            <h2 className="text-lg font-bold">
              Gym Branding
            </h2>

          </div>

          <div className="flex flex-wrap
          items-center gap-6">

            <div className="w-28 h-28 bg-neutral-950
            border border-white/10 rounded-xl
            flex items-center justify-center">

              <img
                src={form.logo || "/optimum-logo.png"}
                alt="Gym logo"
                className="w-24 h-24 object-contain"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith(
                    "/optimum-logo.png"
                  )) {
                    e.currentTarget.src =
                      "/optimum-logo.png";
                  }
                }}
              />

            </div>

            <div className="flex-1 min-w-0">

              <label className="space-y-2 block">

                <span className="text-sm text-neutral-400
                flex items-center gap-2">

                  <Image size={16} />
                  Logo Path

                </span>

                <input
                  name="logo"
                  value={form.logo}
                  onChange={handleChange}
                  placeholder="/optimum-logo.png"
                  className={inputStyle}
                />

              </label>

              <p className="text-xs text-neutral-500 mt-2">
                Use an image available in the public folder.
              </p>

            </div>

          </div>

          <div>

            <label className="text-sm text-neutral-400">
              Primary Brand Color
            </label>

            <div className="flex items-center gap-4 mt-3">

              <input
                type="color"
                name="primaryColor"
                value={form.primaryColor}
                onChange={handleChange}
                className="w-16 h-12 cursor-pointer
                bg-neutral-950 rounded-lg"
              />

              <span className="font-mono text-neutral-300">
                {form.primaryColor}
              </span>

            </div>

          </div>

          {/* Branding Preview */}

          <div className="bg-neutral-950 rounded-xl
          border border-white/10 p-6">

            <p className="text-neutral-500 text-xs mb-4">
              BRANDING PREVIEW
            </p>

            <h3
              className="text-2xl font-black"
              style={{ color: form.primaryColor }}
            >
              {form.name || "Gym Name"}
            </h3>

            <p className="text-neutral-400 text-sm mt-2">
              Train harder. Become stronger.
            </p>

            <div
              className="inline-block px-5 py-3
              rounded-lg mt-5 font-bold text-sm"
              style={{
                backgroundColor: form.primaryColor,
                color: "#000000",
              }}
            >
              Join Now
            </div>

          </div>

        </section>

        {/* Account Security */}

        <section className="bg-neutral-900 border
        border-white/10 rounded-xl p-6">

          <div className="flex items-center gap-3">

            <ShieldCheck
              size={24}
              className="text-lime-400"
            />

            <h2 className="text-lg font-bold">
              Account Security
            </h2>

          </div>

          <div className="mt-5 space-y-3 text-sm">

            <p className="text-neutral-400">
              Logged in as
            </p>

            <p className="font-medium">
              {user?.email}
            </p>

            <span className="inline-block bg-lime-400/10
            text-lime-400 rounded-full px-3 py-1 text-xs">

              Gym Owner

            </span>

          </div>

        </section>

        {/* Save Button */}

        <div className="flex justify-end">

          <button
            type="submit"
            disabled={saving}
            className="bg-lime-400 text-black font-bold
            px-6 py-3 rounded-lg flex items-center gap-2
            hover:bg-lime-300 disabled:opacity-50"
          >

            <Save size={19} />

            {saving ? "Saving..." : "Save Changes"}

          </button>

        </div>

          </form>

      <ChangePassword />

    </div>
  );
}

export default Settings;