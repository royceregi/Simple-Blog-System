export const USER_ROLES = ['admin', 'moderator', 'user'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === 'string' &&
    (USER_ROLES as readonly string[]).includes(value)
  );
}

export function normalizeUserRole(value: unknown): UserRole {
  return isUserRole(value) ? value : 'user';
}

export function isAdmin(role: unknown): boolean {
  return normalizeUserRole(role) === 'admin';
}

export function isModerator(role: unknown): boolean {
  return normalizeUserRole(role) === 'moderator';
}

export function isStaff(role: unknown): boolean {
  const normalized = normalizeUserRole(role);
  return normalized === 'admin' || normalized === 'moderator';
}

/** Any signed-in account can use the creator dashboard for their own content. */
export function canAccessDashboard(role: unknown): boolean {
  return isUserRole(role) || typeof role === 'string';
}

/** Admin-only taxonomy management (categories / tags). */
export function canManageTaxonomy(role: unknown): boolean {
  return isAdmin(role);
}

export function canModerateContent(role: unknown): boolean {
  return isAdmin(role);
}

/** Admin-only destructive / system actions (reserved for later features). */
export function canManageUsers(role: unknown): boolean {
  return isAdmin(role);
}
