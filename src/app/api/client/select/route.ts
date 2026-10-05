import { cookies } from "next/headers";
import { getAccessibleClients, SELECTED_CLIENT_COOKIE } from "@/lib/auth/client-access";
import { successResponse, errorResponse } from "@/lib/api/response";

export async function POST(request: Request) {
  try {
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

    const cookieStore = await cookies();
    cookieStore.set(SELECTED_CLIENT_COOKIE, client.id, {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return successResponse({
      selectedClientId: client.id,
      name: client.name,
      slug: client.slug,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to switch client";
    return errorResponse("INTERNAL_SERVER_ERROR", message, 500);
  }
}
