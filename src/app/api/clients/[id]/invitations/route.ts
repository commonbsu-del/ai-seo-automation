import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/user";
import { getAccessibleClients } from "@/lib/auth/client-access";
import { canManageUsers, canAssignRole, DISPLAY_ROLE_MAP } from "@/lib/auth/roles";
import { successResponse, errorResponse } from "@/lib/api/response";
import type { ClientRole } from "@/lib/supabase/types";

export async function POST(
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

    if (!canManageUsers(client.role)) {
      return errorResponse(
        "FORBIDDEN",
        "Your role does not permit inviting users to this client workspace",
        403
      );
    }

    const body = await request.json();
    const { email, role: rawRole } = body;

    if (!email || typeof email !== "string") {
      return errorResponse("VALIDATION_ERROR", "Valid email is required", 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return errorResponse("VALIDATION_ERROR", "Invalid email format", 400);
    }

    // Role can be either database role or UI display role
    const targetRole: ClientRole =
      (DISPLAY_ROLE_MAP as Record<string, ClientRole>)[rawRole] || (rawRole as ClientRole);

    const validRoles: ClientRole[] = [
      "agency_admin",
      "agency_manager",
      "client_admin",
      "client_user",
      "viewer",
    ];

    if (!validRoles.includes(targetRole)) {
      return errorResponse("VALIDATION_ERROR", `Invalid role: ${rawRole}`, 400);
    }

    // Role escalation check
    if (!canAssignRole(client.role, targetRole)) {
      return errorResponse(
        "FORBIDDEN",
        "You cannot assign a role with higher privileges than your own permissions",
        403
      );
    }

    const supabase = createAdminClient();

    // Check if invitation already pending
    const { data: existingInvite } = await supabase
      .from("client_invitations")
      .select("id")
      .eq("client_id", client.id)
      .eq("email", normalizedEmail)
      .eq("status", "pending")
      .maybeSingle();

    if (existingInvite) {
      return errorResponse(
        "CONFLICT",
        "An active pending invitation already exists for this email address.",
        409
      );
    }

    const { data: inviteRecord, error: insertError } = await supabase
      .from("client_invitations")
      .insert({
        client_id: client.id,
        email: normalizedEmail,
        role: targetRole,
        status: "pending",
        invited_by: user.id,
      })
      .select()
      .single();

    if (insertError) {
      return errorResponse(
        "DATABASE_ERROR",
        insertError.message || "Failed to create invitation",
        500
      );
    }

    return successResponse(
      {
        invitation: inviteRecord,
        emailStatus: "invitation_created",
        note: "Invitation registered in database. If Supabase SMTP is configured, auth delivery triggers upon account creation.",
      },
      201
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Invitation failed";
    return errorResponse("INTERNAL_SERVER_ERROR", message, 500);
  }
}
