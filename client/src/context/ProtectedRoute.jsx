import { Navigate, useLocation, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useEffect } from "react";
import AccessDenied from "../common/AccessDenied";
import { LoadingExperience } from "../common/loading";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, loading, isAuthenticated, authChecked, checkAuth } = useAuth();

  const location = useLocation();

  // Resolve initial authentication
  useEffect(() => {
    if (!authChecked && !loading) {
      checkAuth();
    }
  }, [authChecked, loading, checkAuth]);

  // Prevent protected components from mounting
  // until initial authentication is resolved
  if (!authChecked || (loading && !isAuthenticated)) {
    return (
      <LoadingExperience
        phase="authenticating"
        title="Authenticating your session"
        description="Verifying your credentials and preparing your workspace..."
        identity={user?.username || "SportSync"}
        identityType={user?.username ? "user" : "module"}
        variant="fullscreen"
      />
    );
  }

  // Authentication validation
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role-based authorization
  if (allowedRoles.length > 0) {
    const userRole = user?.role?.toLowerCase();

    const normalizedAllowedRoles = allowedRoles.map((role) =>
      role.toLowerCase(),
    );

    if (!normalizedAllowedRoles.includes(userRole)) {
      return (
        <AccessDenied currentRole={user?.role} requiredRoles={allowedRoles} />
      );
    }
  }

  // Support component wrappers and nested routes
  return children ?? <Outlet />;
}
