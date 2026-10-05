import { getCurrentUser } from "@/lib/auth/user";
import { getCurrentClient, getAccessibleClients } from "@/lib/auth/client-access";
import { successResponse, errorResponse } from "@/lib/api/response";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("UNAUTHORIZED", "Not authenticated", 401);
    }

    const currentClient = await getCurrentClient();
    const accessibleClients = await getAccessibleClients();

    return successResponse({
      user,
      currentClient,
      accessibleClientsCount: accessibleClients.length,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get auth status";
    return errorResponse("INTERNAL_SERVER_ERROR", message, 500);
  }
}
