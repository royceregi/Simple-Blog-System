import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '@/hooks/use-auth';
import { isAdmin, isStaff, type UserRole } from '@/lib/roles';

export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export function GuestRoute() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

interface RoleRouteProps {
  roles?: UserRole[];
  /** Convenience: admin or moderator */
  staff?: boolean;
  /** Convenience: admin only */
  admin?: boolean;
  /** Where to send unauthorized authenticated users */
  fallbackTo?: string;
}

/**
 * Role-aware guard for elevated feature routes.
 * Dashboard stays on ProtectedRoute so all roles can write their own posts.
 */
export function RoleRoute({
  roles,
  staff = false,
  admin = false,
  fallbackTo = '/',
}: RoleRouteProps) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (admin && !isAdmin(user.role)) {
    return <Navigate to={fallbackTo} replace />;
  }

  if (staff && !isStaff(user.role)) {
    return <Navigate to={fallbackTo} replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user.role as UserRole)) {
    return <Navigate to={fallbackTo} replace />;
  }

  return <Outlet />;
}

/** Admin-only route guard (alias of RoleRoute with admin=true). */
export function AdminRoute({
  fallbackTo = '/dashboard',
}: {
  fallbackTo?: string;
}) {
  return <RoleRoute admin fallbackTo={fallbackTo} />;
}
