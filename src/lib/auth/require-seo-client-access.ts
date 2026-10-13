import "server-only";

import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getAccessibleClients, type AccessibleClient } from "./client-access";
import type { ClientRole } from "@/lib/supabase/types";

export interface RequireSeoClientAccessOptions {
  disallowViewer?: boolean;
  requiredRoles?: ClientRole[];
}

export interface VerifiedSeoClientAccess {
  userId: string;
  email: string;
  client: AccessibleClient;
  role: ClientRole;
}

export type RequireSeoClientAccessResult =
  | {
      ok: true;
      data: VerifiedSeoClientAccess;
    }
  | {
      ok: false;
      status: 400 | 401 | 403;
      response: NextResponse;
    };

const uuidSchema = z.string().uuid();

/**
 * Shared authorization helper for SEO API routes.
 * 
 * 1. Checks Supabase auth claims on the server client (never trusts browser headers).
 * 2. Returns 401 if unauthenticated.
 * 3. Validates client_id format as a UUID (returns 400 if malformed).
 * 4. Verifies membership using the existing source of truth (public.client_members via getAccessibleClients).
 * 5. Returns 403 if unauthorized.
 * 6. Returns 403 if role is disallowed (e.g. viewer for mutating operations).
 * 7. Returns verified identity and client context.
 */
export async function requireSeoClientAccess(
  clientId: unknown,
  requestId: string,
  options?: RequireSeoClientAccessOptions
): Promise<RequireSeoClientAccessResult> {
  // 1. Create/use the request-specific Supabase server client
  const supabase = await createClient();

  // 2. Verify identity using supabase.auth.getClaims() with supabase.auth.getUser() fallback
  const { data: claimsData } = await supabase.auth.getClaims();
  let verifiedUserId = claimsData?.claims?.sub as string | undefined;
  let verifiedEmail = (claimsData?.claims?.email as string) || undefined;

  if (!verifiedUserId) {
    const { data: userData } = await supabase.auth.getUser();
    if (userData?.user) {
      verifiedUserId = userData.user.id;
      verifiedEmail = userData.user.email;
    }
  }

  if (!verifiedUserId) {
    return {
      ok: false,
      status: 401,
      response: NextResponse.json(
        {
          ok: false,
          request_id: requestId,
          error: {
            code: "unauthenticated",
            message: "Authentication required.",
          },
        },
        { status: 401 }
      ),
    };
  }

  // 3. Validate client_id format
  const isUuid = typeof clientId === "string" && uuidSchema.safeParse(clientId).success;
  if (!isUuid) {
    return {
      ok: false,
      status: 400,
      response: NextResponse.json(
        {
          ok: false,
          request_id: requestId,
          error: {
            code: "invalid_request",
            message: "A valid client_id UUID is required.",
          },
        },
        { status: 400 }
      ),
    };
  }

  // 4. Verify membership using the EXISTING client-access source of truth
  const accessibleClients = await getAccessibleClients();
  const matchedClient = accessibleClients.find((c) => c.id === clientId);

  if (!matchedClient) {
    return {
      ok: false,
      status: 403,
      response: NextResponse.json(
        {
          ok: false,
          request_id: requestId,
          error: {
            code: "client_access_denied",
            message: "You do not have access to this client.",
          },
        },
        { status: 403 }
      ),
    };
  }

  // 5. Role restrictions check (e.g. read-only viewer trying to execute privileged mutations)
  if (options?.disallowViewer && matchedClient.role === "viewer") {
    return {
      ok: false,
      status: 403,
      response: NextResponse.json(
        {
          ok: false,
          request_id: requestId,
          error: {
            code: "insufficient_permissions",
            message: "Your role (viewer) does not permit modifying or triggering actions on this client.",
          },
        },
        { status: 403 }
      ),
    };
  }

  if (options?.requiredRoles && !options.requiredRoles.includes(matchedClient.role)) {
    return {
      ok: false,
      status: 403,
      response: NextResponse.json(
        {
          ok: false,
          request_id: requestId,
          error: {
            code: "insufficient_permissions",
            message: "Your role does not have permission to perform this administrative operation.",
          },
        },
        { status: 403 }
      ),
    };
  }

  // 6. Derive verified identity strictly from server claims/session (never browser body)
  const userId = verifiedUserId;
  const email = verifiedEmail || "";

  return {
    ok: true,
    data: {
      userId,
      email,
      client: matchedClient,
      role: matchedClient.role,
    },
  };
}
