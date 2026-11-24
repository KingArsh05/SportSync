import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useEffect } from "react";
import AccessDenied from "../common/AccessDenied";
import { LoadingExperience } from "../common/loading";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, loading, isAuthenticated, authChecked, checkAuth } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!authChecked) {
      checkAuth();
    }
  }, [authChecked, checkAuth]);

  if (loading || !authChecked) {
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

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0) {
    const userRole = user?.role?.toLowerCase();
    const normalizedAllowedRoles = allowedRoles.map((r) => r.toLowerCase());
    const hasAccess = normalizedAllowedRoles.includes(userRole);
    if (!hasAccess) {
      return (
        <AccessDenied
          currentRole={user?.role}
          requiredRoles={allowedRoles}
        />
      );
    }
  }

  return children;
}
