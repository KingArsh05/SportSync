import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useEffect } from "react";
import AccessDenied from "../common/AccessDenied";
import { LoadingExperience } from "../common/loading";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, loading, isAuthenticated, authChecked, checkAuth } = useAuth();
  const location = useLocation();

  // Lazy auth check - only runs when navigating to a protected route
  useEffect(() => {
    if (!authChecked) {
      checkAuth();
    }
  }, [authChecked, checkAuth]);

  // Show authenticating loading experience when checking auth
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

  // Once verification is confirmed complete, redirect only if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role-based access if roles are specified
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

  // All checks passed - render children
  return children;
}
