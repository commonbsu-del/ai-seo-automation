import * as React from "react";
import { requireClientAccess } from "@/lib/auth/client-access";
import { redirect } from "next/navigation";

export default async function ClientWorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Server-side direct client URL protection
  // Wexley user attempting to access /clients/ravencraft is blocked here
  try {
    await requireClientAccess(id);
  } catch {
    redirect("/clients?error=unauthorized_client_access");
  }

  return <>{children}</>;
}
