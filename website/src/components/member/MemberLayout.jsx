import {
  Outlet,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  Home,
  CalendarDays,
  Receipt,
  User,
  LogOut,
} from "lucide-react";

import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useGym } from "../../context/GymContext";

const links = [
  {
    name: "Home",
    path: "/member/dashboard",
    icon: Home,
  },
  {
    name: "Attendance",
    path: "/member/attendance",
    icon: CalendarDays,
  },
  {
    name: "Receipts",
    path: "/member/receipts",
    icon: Receipt,
  },
  {
    name: "Profile",
    path: "/member/profile",
    icon: User,
  },
];

function MemberLayout() {
  const { logout } = useAuth();
  const { gym } = useGym();

  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const brandColor = gym.primaryColor || "#a3e635";

  const handleLogout = async () => {
    setLoggingOut(true);
    setError("");

    try {
      await logout();

      navigate("/member/login", {
        replace: true,
      });

    } catch {
      setError("Unable to logout. Please try again.");

    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white">

      {/* Header */}

      <header className="sticky top-0 z-40
      bg-neutral-950 border-b border-white/10">

        <div className="max-w-5xl mx-auto px-5 py-4
        flex items-center justify-between gap-4">

          <div className="flex items-center gap-3 min-w-0">

            <img
              src={gym.logo || "/optimum-logo.png"}
              alt={gym.name}
              className="w-12 h-12 rounded-full object-contain shrink-0"
              onError={(e) => {
                if (!e.currentTarget.src.endsWith("/optimum-logo.png")) {
                  e.currentTarget.src = "/optimum-logo.png";
                }
              }}
            />

            <div className="min-w-0">

              <h1 className="font-black text-lg leading-tight">
                {gym.name.toUpperCase()}
              </h1>

              <p
                style={{ color: brandColor }}
                className="text-xs tracking-widest mt-1"
              >
                MEMBER PORTAL
              </p>

            </div>

          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            aria-label="Logout"
            className="flex items-center gap-2 shrink-0
            text-neutral-400 hover:text-red-400
            text-sm disabled:opacity-50"
          >

            <LogOut size={19} />

            <span className="hidden sm:inline">
              {loggingOut ? "Logging out..." : "Logout"}
            </span>

          </button>

        </div>

      </header>

      {/* Error Message */}

      {error && (
        <p
          role="alert"
          className="text-red-400 text-sm text-center p-3"
        >
          {error}
        </p>
      )}

      {/* Main Content */}

      <main
        className="max-w-5xl mx-auto px-5 py-7"
        style={{
          paddingBottom: "calc(7rem + env(safe-area-inset-bottom, 0px))",
        }}
      >

        <Outlet />

      </main>

      {/* Bottom Navigation */}

      <nav className="fixed bottom-0 left-0 right-0 z-40
      bg-neutral-900 border-t border-white/10
      pb-[env(safe-area-inset-bottom)]">

        <div className="max-w-lg mx-auto grid grid-cols-4">

          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.path}
                to={link.path}
                style={({ isActive }) => ({
                  color: isActive ? brandColor : undefined,
                })}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-2 py-4
                  text-xs transition-colors ${
                    isActive
                      ? "font-semibold"
                      : "text-neutral-500 hover:text-white"
                  }`
                }
              >

                <Icon size={22} />

                {link.name}

              </NavLink>
            );
          })}

        </div>

      </nav>

    </div>
  );
}

export default MemberLayout;