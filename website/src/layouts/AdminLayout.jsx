import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import Sidebar from "../components/admin/Sidebar";
import Header from "../components/admin/Header";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");

  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();

      navigate("/admin/login", {
        replace: true,
      });
    } catch {
      setError("Unable to logout. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white">

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="lg:ml-64 min-h-screen">

        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="p-5 md:p-8">

          {error && (
            <p
              role="alert"
              className="text-red-400 mb-4"
            >
              {error}
            </p>
          )}

          <Outlet />

        </main>

      </div>

    </div>
  );
}

export default AdminLayout;