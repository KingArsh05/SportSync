import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useEffect } from "react";
import AccessDenied from "../common/AccessDenied";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, loading, isAuthenticated, authChecked, checkAuth } = useAuth();
  const location = useLocation();

  // Lazy auth check - only runs when navigating to a protected route
  useEffect(() => {
    if (!authChecked) {
      checkAuth();
    }
  }, [authChecked, checkAuth]);

  // Show loading while checking auth OR before authChecked is completed
  if (loading || !authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="w-8 h-8 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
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
