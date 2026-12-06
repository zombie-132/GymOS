import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LoaderCircle } from "lucide-react";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <LoaderCircle
          className="animate-spin text-lime-400"
          size={40}
        />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const allowedRoles = [
    "super_admin",
    "owner",
    "receptionist",
    "trainer",
  ];

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;