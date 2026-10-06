import { NextResponse } from "next/server";
import { getAccessibleClients, getCurrentClient } from "@/lib/auth/client-access";
import { getCurrentUser } from "@/lib/auth/user";
import { errorResponse } from "@/lib/api/response";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("UNAUTHORIZED", "Authentication required", 401);
    }

    const clients = await getAccessibleClients();
    const currentClient = await getCurrentClient();

    const payload = {
      clients,
      currentClientId: currentClient?.id || null,
      activeClient: currentClient,
    };

    return NextResponse.json({
      ok: true,
      ...payload,
      data: payload,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load clients";
    return errorResponse("INTERNAL_SERVER_ERROR", message, 500);
  }
}
