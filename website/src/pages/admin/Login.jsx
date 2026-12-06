import { useState } from "react";
import {
  Dumbbell,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const user = await login(email, password);

      const allowedRoles = [
        "super_admin",
        "owner",
        "receptionist",
        "trainer",
      ];

      if (!allowedRoles.includes(user.role)) {
        await logout();
        setError("You are not authorized to access this dashboard.");
        return;
      }
       navigate(
  user.role === "trainer"
    ? "/admin/attendance"
    : "/admin/dashboard",
  { replace: true }
);
     

    } catch (err) {
      setError(
        err.response?.data?.message ||

        "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white grid lg:grid-cols-2">

      {/* Branding Section */}

      <div className="hidden lg:flex relative flex-col justify-between p-16 bg-neutral-900 overflow-hidden">

        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=85')] bg-cover bg-center opacity-20" />

        <div className="relative z-10 flex items-center gap-3">
          <Dumbbell size={40} className="text-lime-400" />
          <h1 className="text-3xl font-black">GymOS</h1>
        </div>

        <div className="relative z-10">
          <p className="text-lime-400 text-sm tracking-widest mb-5">
            SMART GYM MANAGEMENT
          </p>

          <h2 className="text-6xl font-black leading-tight">
            MANAGE BETTER.
            <br />
            <span className="text-lime-400">
              GROW STRONGER.
            </span>
          </h2>

          <p className="text-neutral-400 mt-6 max-w-md leading-relaxed">
            Manage memberships, payments, attendance and
            daily gym operations from one powerful platform.
          </p>
        </div>

        <p className="relative z-10 text-neutral-500 text-sm">
          GymOS — Gym Management Platform
        </p>

      </div>

      {/* Login Section */}

      <div className="flex items-center justify-center p-6">

        <div className="w-full max-w-md">

          <Link
            to="/"
            className="flex items-center gap-2 text-neutral-400 hover:text-lime-400 mb-10 text-sm"
          >
            <ArrowLeft size={17} />
            Back to website
          </Link>

          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <Dumbbell className="text-lime-400" size={32} />
            <h2 className="text-2xl font-black">GymOS</h2>
          </div>

          <h2 className="text-4xl font-bold">
            Welcome back.
          </h2>

          <p className="text-neutral-400 mt-3 mb-8">
            Sign in to manage your gym.
          </p>

          {error && (
            <div
              role="alert"
              className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 text-sm rounded-lg mb-6"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label htmlFor="email" className="text-sm block mb-2">
                Email address
              </label>

              <div className="flex items-center gap-3 bg-neutral-900 border border-white/10 rounded-lg px-4 focus-within:border-lime-400">

                <Mail size={19} className="text-neutral-500" />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="username"
                  required
                  className="w-full bg-transparent py-4 outline-none"
                />

              </div>
            </div>

            <div>
              <label htmlFor="password" className="text-sm block mb-2">
                Password
              </label>

              <div className="flex items-center gap-3 bg-neutral-900 border border-white/10 rounded-lg px-4 focus-within:border-lime-400">

                <LockKeyhole
                  size={19}
                  className="text-neutral-500"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full bg-transparent py-4 outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-neutral-500 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-lime-400 text-black font-bold py-4 rounded-lg flex items-center justify-center gap-3 hover:bg-lime-300 transition cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={20} />
                </>
              )}
            </button>

          </form>

          <p className="text-center text-neutral-500 text-xs mt-8">
            Authorized personnel only.
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;