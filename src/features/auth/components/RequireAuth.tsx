import { Navigate, Outlet, useLocation } from "react-router";
import type { User } from "../api";
import { useAuthStore } from "../store";

export function RequireAuth({ role }: { role?: User["role"] }) {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }
  if (role && user.role !== role) return <Navigate to="/catalogue" replace />;
  return <Outlet />;
}
