import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  Dumbbell,
  LayoutDashboard,
  Users,
  CalendarDays,
  ClipboardList,
  Wallet,
  Receipt,
  Fingerprint,
  MessageCircle,
  Bell,
  ChartNoAxesCombined,
  Contact,
  Settings,
  LockKeyhole,
  LogOut,
  X,
} from "lucide-react";

const navigation = [
  {
    name: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
    roles: ["owner", "receptionist"],
  },
  {
    name: "Members",
    path: "/admin/members",
    icon: Users,
    roles: ["owner", "receptionist"],
  },
  {
    name: "Memberships",
    path: "/admin/memberships",
    icon: CalendarDays,
    roles: ["owner", "receptionist"],
  },
  {
    name: "Plans",
    path: "/admin/plans",
    icon: ClipboardList,
    roles: ["owner", "receptionist"],
  },
  {
    name: "Payments",
    path: "/admin/payments",
    icon: Wallet,
    roles: ["owner", "receptionist"],
  },
  {
    name: "Receipts",
    path: "/admin/receipts",
    icon: Receipt,
    roles: ["owner", "receptionist"],
  },
  {
    name: "Attendance",
    path: "/admin/attendance",
    icon: Fingerprint,
    roles: ["owner", "receptionist", "trainer"],
  },
  {
    name: "Enquiries",
    path: "/admin/enquiries",
    icon: MessageCircle,
    roles: ["owner", "receptionist"],
  },
  {
    name: "Notifications",
    path: "/admin/notifications",
    icon: Bell,
    roles: ["owner", "receptionist"],
  },
  {
    name: "Reports",
    path: "/admin/reports",
    icon: ChartNoAxesCombined,
    roles: ["owner"],
  },
  {
    name: "Staff",
    path: "/admin/staff",
    icon: Contact,
    roles: ["owner"],
  },
  {
    name: "Settings",
    path: "/admin/settings",
    icon: Settings,
    roles: ["owner"],
  },
  {
    name: "Change Password",
    path: "/admin/change-password",
    icon: LockKeyhole,
    roles: [
      "owner",
      "receptionist",
      "trainer",
      "super_admin",
    ],
  },
];

function Sidebar({ isOpen, onClose, onLogout }) {
  const { user } = useAuth();

  const visibleLinks = navigation.filter(
    (item) => item.roles.includes(user?.role)
  );

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-dvh w-64
        bg-neutral-900 border-r border-white/10
        z-50 flex flex-col transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      >

        {/* Sidebar Header */}

        <div className="h-20 px-6 flex items-center
        justify-between border-b border-white/10">

          <div className="flex items-center gap-3">

            <Dumbbell
              size={30}
              className="text-lime-400"
            />

            <div>

              <h1 className="text-xl font-black">
                GymOS
              </h1>

              <p className="text-neutral-500 text-xs">
                Management Platform
              </p>

            </div>

          </div>

          <button
            onClick={onClose}
            className="lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>

        </div>

        {/* Navigation */}

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">

          <p className="text-neutral-500 text-xs
          tracking-widest px-3 py-4">
            WORKSPACE
          </p>

          {visibleLinks.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3
                  rounded-lg text-sm transition-colors
                  ${
                    isActive
                      ? "bg-lime-400/10 text-lime-400 font-medium"
                      : "text-neutral-400 hover:bg-white/5 hover:text-white"
                  }`
                }
              >

                <Icon size={19} />

                {item.name}

              </NavLink>
            );
          })}

        </nav>

        {/* User Information */}

        <div className="p-4 border-t border-white/10">

          <div className="mb-4 px-3">

            <p className="text-sm font-semibold">
              {user?.name}
            </p>

            <p className="text-xs text-neutral-500 capitalize mt-1">
              {user?.role?.replaceAll("_", " ")}
            </p>

          </div>

          {/* Logout */}

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3
            text-neutral-400 hover:text-red-400
            hover:bg-red-500/10 rounded-lg cursor-pointer"
          >

            <LogOut size={19} />

            Logout

          </button>

        </div>

      </aside>
    </>
  );
}

export default Sidebar;