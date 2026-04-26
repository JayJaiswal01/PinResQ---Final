import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import type { ReactNode } from "react";
import type { UserRole } from "@/lib/types";

export function RoleRoute({
  children,
  allow,
}: {
  children: ReactNode;
  allow: UserRole[];
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }
  if (!allow.includes(user.role)) {
    // Send the user to the dashboard appropriate to their role.
    const fallback =
      user.role === "admin"
        ? "/admin"
        : user.role === "volunteer"
          ? "/volunteer"
          : "/dashboard";
    return <Navigate to={fallback} replace />;
  }
  return <>{children}</>;
}

/** Best route for a given role after login. */
export function dashboardForRole(role: UserRole): string {
  if (role === "admin") return "/admin";
  if (role === "volunteer") return "/volunteer";
  return "/dashboard";
}
