import type { ClientRole } from "@/lib/supabase/types";

export type RoleString = ClientRole;

export type DisplayRole =
  | "Agency Admin"
  | "Agency Manager"
  | "Client Admin"
  | "Client User"
  | "Viewer";

export const ROLE_DISPLAY_MAP: Record<ClientRole, DisplayRole> = {
  agency_admin: "Agency Admin",
  agency_manager: "Agency Manager",
  client_admin: "Client Admin",
  client_user: "Client User",
  viewer: "Viewer",
};

export const DISPLAY_ROLE_MAP: Record<DisplayRole, ClientRole> = {
  "Agency Admin": "agency_admin",
  "Agency Manager": "agency_manager",
  "Client Admin": "client_admin",
  "Client User": "client_user",
  Viewer: "viewer",
};

/**
 * Checks if a given role is allowed to invite, edit, or remove client workspace users.
 */
export function canManageUsers(role?: ClientRole | null): boolean {
  if (!role) return false;
  return role === "agency_admin" || role === "agency_manager" || role === "client_admin";
}

/**
 * Checks if a given role is allowed to edit client settings or integrations.
 */
export function canManageClient(role?: ClientRole | null): boolean {
  if (!role) return false;
  return role === "agency_admin" || role === "client_admin";
}

/**
 * Checks if a given role has at least view-level access.
 */
export function canViewClient(role?: ClientRole | null): boolean {
  if (!role) return false;
  return (
    role === "agency_admin" ||
    role === "agency_manager" ||
    role === "client_admin" ||
    role === "client_user" ||
    role === "viewer"
  );
}

/**
 * Validates whether an inviter can assign a target role to a user.
 * Prevents unauthorized role escalation:
 * - Agency Admin: Can assign any role.
 * - Agency Manager: Can assign client_admin, client_user, viewer.
 * - Client Admin: Can assign client_admin, client_user, viewer.
 * - Client User & Viewer: Cannot assign roles.
 */
export function canAssignRole(inviterRole: ClientRole, targetRole: ClientRole): boolean {
  if (inviterRole === "agency_admin") return true;

  if (inviterRole === "agency_manager" || inviterRole === "client_admin") {
    // Cannot assign agency-level roles
    return (
      targetRole === "client_admin" ||
      targetRole === "client_user" ||
      targetRole === "viewer"
    );
  }

  return false;
}
