import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Dumbbell, Eye, EyeOff, ArrowLeft } from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function MemberLogin() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const user = await login(email, password);

      if (user.role !== "member") {
        await logout();

        setError("Please use the staff login page.");
        return;
      }

      navigate("/member/dashboard", {
        replace: true,
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to login. Check your credentials."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white
    flex items-center justify-center px-5 py-10">

      <div className="w-full max-w-md">

        <Link
          to="/"
          className="flex items-center gap-2 text-neutral-400
          hover:text-lime-400 text-sm mb-8"
        >
          <ArrowLeft size={18} />
          Back to website
        </Link>

        <div className="text-center mb-8">

          <Dumbbell
            size={48}
            className="text-lime-400 mx-auto mb-5"
          />

          <h1 className="text-3xl font-black">
            OPTIMUM
          </h1>

          <p className="text-lime-400 tracking-widest text-sm">
            HEALTH GYM
          </p>

        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-neutral-900 border border-white/10
          rounded-2xl p-7 space-y-5"
        >

          <div>
            <h2 className="text-2xl font-bold">
              Member Login
            </h2>

            <p className="text-neutral-400 text-sm mt-2">
              Access your personal fitness dashboard.
            </p>
          </div>

          {error && (
            <p role="alert" className="bg-red-500/10
            text-red-400 rounded-lg p-3 text-sm">
              {error}
            </p>
          )}

          <div>

            <label className="block text-sm mb-2">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
              className="w-full bg-neutral-950 border
              border-white/10 rounded-lg px-4 py-3
              outline-none focus:border-lime-400"
            />

          </div>

          <div>

            <label className="block text-sm mb-2">
              Password
            </label>

            <div className="relative">

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-lime-400 text-black
            font-bold rounded-lg py-3 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login"}
          </button>

          <p className="text-neutral-500 text-xs
          text-center leading-relaxed">
            Don't have an account? Contact your gym reception
            to activate your member portal.
          </p>

        </form>

      </div>

    </div>
  );
}

export default MemberLogin;