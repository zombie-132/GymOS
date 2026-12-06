import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function MemberProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950
      text-lime-400 flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "member") {
    return (
      <Navigate
        to="/member/login"
        replace
      />
    );
  }

  return <Outlet />;
}

export default MemberProtectedRoute;