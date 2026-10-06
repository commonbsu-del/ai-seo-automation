import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAccessibleClients, SELECTED_CLIENT_COOKIE } from "@/lib/auth/client-access";
import { successResponse, errorResponse } from "@/lib/api/response";
import { getCurrentUser } from "@/lib/auth/user";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse("UNAUTHORIZED", "Authentication required", 401);
    }

    const body = await request.json();
    const { clientId } = body;

    if (!clientId || typeof clientId !== "string") {
      return errorResponse("VALIDATION_ERROR", "clientId is required", 400);
    }

    const accessibleClients = await getAccessibleClients();

    const client = accessibleClients.find(
      (c) => c.id === clientId || c.slug === clientId
    );

    if (!client) {
      return errorResponse(
        "FORBIDDEN",
        "You do not have permission to access this client workspace.",
        403
      );
    }

    if (client.status === "archived") {
      return errorResponse(
        "FORBIDDEN",
        "This client workspace is archived and cannot be activated.",
        403
      );
    }

    const cookieStore = await cookies();
    cookieStore.set(SELECTED_CLIENT_COOKIE, client.id, {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    const result = {
      selectedClientId: client.id,
      activeClient: client,
      name: client.name,
      slug: client.slug,
      status: client.status,
      role: client.role,
    };

    return NextResponse.json({
      ok: true,
      ...result,
      data: result,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to switch client";
    return errorResponse("INTERNAL_SERVER_ERROR", message, 500);
  }
}
