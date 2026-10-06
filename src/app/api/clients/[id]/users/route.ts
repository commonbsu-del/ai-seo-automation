import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/user";
import { getAccessibleClients } from "@/lib/auth/client-access";
import { canManageUsers, canAssignRole, ROLE_DISPLAY_MAP, DISPLAY_ROLE_MAP } from "@/lib/auth/roles";
import { successResponse, errorResponse } from "@/lib/api/response";
import type { ClientRole } from "@/lib/supabase/types";

interface MemberRecord {
  role: string;
  created_at: string;
  user_id?: string;
  profiles: {
    id: string;
    full_name: string | null;
  } | null;
}

interface InvitationRecord {
  id: string;
  client_id: string;
  email: string;
  role: string;
  status: string;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clientIdOrSlug } = await context.params;
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("UNAUTHORIZED", "Authentication required", 401);
    }

    const accessibleClients = await getAccessibleClients();
    const client = accessibleClients.find(
      (c) => c.id === clientIdOrSlug || c.slug === clientIdOrSlug
    );

    if (!client) {
      return errorResponse("FORBIDDEN", "Client workspace access denied", 403);
    }

    const supabase = await createClient();

    // Query members belonging strictly to this client
    const { data: members, error: membersError } = await supabase
      .from("client_members")
      .select(`
        role,
        created_at,
        profiles (
          id,
          full_name
        )
      `)
      .eq("client_id", client.id)
      .eq("active", true);

    // Query pending invitations for this client
    const { data: invitations } = await supabase
      .from("client_invitations")
      .select("*")
      .eq("client_id", client.id)
      .eq("status", "pending");

    if (membersError) {
      return errorResponse(
        "DATABASE_ERROR",
        membersError.message || "Failed to retrieve client users",
        500
      );
    }

    const typedMembers = (members || []) as unknown as MemberRecord[];
    const typedInvitations = (invitations || []) as unknown as InvitationRecord[];

    const userList = typedMembers.map((m) => {
      const p = m.profiles;
      const roleKey = m.role as ClientRole;
      const displayName = p?.full_name || "User";
      return {
        id: p?.id || m.user_id || "",
        name: displayName,
        email: "",
        role: ROLE_DISPLAY_MAP[roleKey] || roleKey,
        dbRole: roleKey,
        status: "Active",
        avatarInitials: (displayName[0] || "U").toUpperCase(),
      };
    });

    const pendingList = typedInvitations.map((inv) => {
      const roleKey = inv.role as ClientRole;
      return {
        id: inv.id,
        name: inv.email.split("@")[0],
        email: inv.email,
        role: ROLE_DISPLAY_MAP[roleKey] || roleKey,
        dbRole: roleKey,
        status: "Pending Invitation",
        avatarInitials: inv.email[0].toUpperCase(),
      };
    });

    return successResponse({
      client: {
        id: client.id,
        name: client.name,
        slug: client.slug,
        currentUserRole: client.role,
      },
      users: [...userList, ...pendingList],
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load users";
    return errorResponse("INTERNAL_SERVER_ERROR", message, 500);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clientIdOrSlug } = await context.params;
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("UNAUTHORIZED", "Authentication required", 401);
    }

    const accessibleClients = await getAccessibleClients();
    const client = accessibleClients.find(
      (c) => c.id === clientIdOrSlug || c.slug === clientIdOrSlug
    );

    if (!client || !canManageUsers(client.role)) {
      return errorResponse("FORBIDDEN", "Permission denied to edit user roles", 403);
    }

    const body = await request.json();
    const { targetUserId, newRole } = body;

    const roleToSet: ClientRole =
      (DISPLAY_ROLE_MAP as Record<string, ClientRole>)[newRole] || (newRole as ClientRole);

    if (!canAssignRole(client.role, roleToSet)) {
      return errorResponse("FORBIDDEN", "Cannot assign role higher than your permissions", 403);
    }

    const supabase = createAdminClient();
    const { error: updateError } = await supabase
      .from("client_members")
      .update({ role: roleToSet })
      .eq("client_id", client.id)
      .eq("user_id", targetUserId);

    if (updateError) {
      return errorResponse("DATABASE_ERROR", updateError.message, 500);
    }

    return successResponse({ success: true, newRole: roleToSet });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update role";
    return errorResponse("INTERNAL_SERVER_ERROR", message, 500);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clientIdOrSlug } = await context.params;
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("UNAUTHORIZED", "Authentication required", 401);
    }

    const accessibleClients = await getAccessibleClients();
    const client = accessibleClients.find(
      (c) => c.id === clientIdOrSlug || c.slug === clientIdOrSlug
    );

    if (!client || !canManageUsers(client.role)) {
      return errorResponse("FORBIDDEN", "Permission denied to remove user", 403);
    }

    const body = await request.json();
    const { targetUserId } = body;

    // Prevent removing own access if you are the last admin
    if (targetUserId === user.id) {
      return errorResponse(
        "BAD_REQUEST",
        "Cannot remove your own admin access from within workspace settings",
        400
      );
    }

    const supabase = createAdminClient();
    const { error: deleteError } = await supabase
      .from("client_members")
      .delete()
      .eq("client_id", client.id)
      .eq("user_id", targetUserId);

    if (deleteError) {
      return errorResponse("DATABASE_ERROR", deleteError.message, 500);
    }

    return successResponse({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to remove user";
    return errorResponse("INTERNAL_SERVER_ERROR", message, 500);
  }
}
