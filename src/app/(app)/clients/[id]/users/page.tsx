"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import {
  Plus,
  RotateCw,
  Shield,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { ClientTabsNav } from "@/components/clients/client-tabs-nav";
import { InviteUserDialog } from "@/components/clients/invite-user-dialog";
import {
  getClientById,
  ROLE_DEFINITIONS,
  type ClientRole,
  type ClientUser,
} from "@/data/mock-clients";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { useToast } from "@/components/ui/toast";

export default function ClientUsersPage() {
  const params = useParams();
  const clientId = (params?.id as string) || "wexley";
  const client = getClientById(clientId);
  const { showToast } = useToast();

  const [users, setUsers] = React.useState<ClientUser[]>(client.users);
  const [isInviteOpen, setIsInviteOpen] = React.useState(false);

  // Remove Access Confirmation Dialog
  const [userToRemove, setUserToRemove] = React.useState<ClientUser | null>(null);
  const [isRemoving, setIsRemoving] = React.useState(false);

  // Change Role Dialog
  const [userToEditRole, setUserToEditRole] = React.useState<ClientUser | null>(null);
  const [newSelectedRole, setNewSelectedRole] = React.useState<ClientRole>("Client Admin");

  // Simulated state preview
  const [previewState, setPreviewState] = React.useState<"normal" | "empty" | "error">("normal");

  React.useEffect(() => {
    let isMounted = true;
    async function loadClientUsers() {
      try {
        const res = await fetch(`/api/clients/${clientId}/users`);
        if (res.ok) {
          const json = await res.json();
          if (json?.data?.users && Array.isArray(json.data.users) && json.data.users.length > 0 && isMounted) {
            setUsers(json.data.users);
          }
        }
      } catch {
        // Fallback to initial mock list
      }
    }
    loadClientUsers();
    return () => {
      isMounted = false;
    };
  }, [clientId]);

  const handleRemoveConfirm = async () => {
    if (!userToRemove) return;
    setIsRemoving(true);

    try {
      await fetch(`/api/clients/${clientId}/users`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: userToRemove.id }),
      });
      setUsers(users.filter((u) => u.id !== userToRemove.id));
      showToast({
        title: "Access Removed",
        description: `Removed ${userToRemove.name || userToRemove.email} from ${client.name}.`,
        type: "info",
      });
    } catch {
      showToast({
        title: "Action Failed",
        description: "Failed to remove user access.",
        type: "error",
      });
    } finally {
      setIsRemoving(false);
      setUserToRemove(null);
    }
  };

  const handleRoleSave = async () => {
    if (!userToEditRole) return;

    try {
      await fetch(`/api/clients/${clientId}/users`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: userToEditRole.id,
          newRole: newSelectedRole,
        }),
      });

      setUsers(
        users.map((u) =>
          u.id === userToEditRole.id ? { ...u, role: newSelectedRole } : u
        )
      );
      showToast({
        title: "Role Updated",
        description: `Updated ${userToEditRole.name || userToEditRole.email} to ${newSelectedRole}.`,
        type: "success",
      });
    } catch {
      showToast({
        title: "Role Update Failed",
        description: "Could not update role.",
        type: "error",
      });
    } finally {
      setUserToEditRole(null);
    }
  };

  const handleResendInvite = (user: ClientUser) => {
    showToast({
      title: "Invitation Resent",
      description: `Sent fresh login link to ${user.email}.`,
      type: "success",
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <PageHeader
        title={`${client.name} Users`}
        description="Manage team member roles and client access permissions for this workspace."
        breadcrumbs={[
          { label: "Platform", href: "/dashboard" },
          { label: "Clients", href: "/clients" },
          { label: client.name, href: `/clients/${client.id}` },
          { label: "Users" },
        ]}
        primaryAction={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsInviteOpen(true)}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            + Invite User
          </Button>
        }
      />

      {/* Subnavigation Tabs */}
      <ClientTabsNav
        clientId={client.id}
        clientName={client.name}
        websiteUrl={client.websiteUrl}
      />

      {/* Preview State Switcher */}
      <div className="flex items-center justify-between text-xs bg-slate-100/70 dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-500 text-[11px] uppercase tracking-wider">
            Preview State:
          </span>
          <div className="inline-flex rounded-md shadow-xs bg-white dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setPreviewState("normal")}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                previewState === "normal"
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Default Table ({users.length} Users)
            </button>
            <button
              type="button"
              onClick={() => setPreviewState("empty")}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                previewState === "empty"
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Empty State
            </button>
            <button
              type="button"
              onClick={() => setPreviewState("error")}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                previewState === "error"
                  ? "bg-blue-600 text-white font-medium"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Error State
            </button>
          </div>
        </div>
      </div>

      {/* Simulated Preview States */}
      {previewState === "error" && (
        <ErrorState
          title="Invitation could not be sent"
          message="SMTP mail relay temporarily unresponsive. User invite will be retried in background queue."
          errorCode="ERR_MAIL_DISPATCH_TIMEOUT"
          onRetry={() => {
            setPreviewState("normal");
            showToast({ title: "Invite re-queued successfully", type: "success" });
          }}
        />
      )}

      {previewState === "empty" && (
        <EmptyState
          title="No additional users have access"
          description={`Only agency administrators can currently access ${client.name}. Invite your client stakeholders or SEO analysts.`}
          actionText="+ Invite User"
          onAction={() => setIsInviteOpen(true)}
        />
      )}

      {/* Normal Users Table */}
      {previewState === "normal" && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                  <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]">
                    User Name
                  </th>
                  <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]">
                    Email Address
                  </th>
                  <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]">
                    Workspace Role
                  </th>
                  <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]">
                    Status
                  </th>
                  <th className="px-4 py-3 font-semibold uppercase tracking-wider text-[11px]">
                    Last Active
                  </th>
                  <th className="px-4 py-3 text-right font-semibold uppercase tracking-wider text-[11px]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {users.map((user) => {
                  const roleDef = ROLE_DEFINITIONS[user.role];
                  const isPending = user.status === "Pending Invitation";

                  return (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                    >
                      {/* Name */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 font-semibold text-white text-xs dark:bg-blue-600">
                            {user.avatarInitials || user.name.charAt(0) || "U"}
                          </div>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {user.name || "—"}
                          </span>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-slate-600 dark:text-slate-400 text-[11px]">
                          {user.email}
                        </span>
                      </td>

                      {/* Role */}
                      <td className="px-4 py-3.5">
                        <Badge variant={roleDef.badgeVariant} className="text-[11px]">
                          {user.role}
                        </Badge>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5">
                        {isPending ? (
                          <Badge variant="warning" className="text-[11px]">
                            Pending Invitation
                          </Badge>
                        ) : (
                          <StatusIndicator status="Active" label="Active" />
                        )}
                      </td>

                      {/* Last Active */}
                      <td className="px-4 py-3.5 font-mono text-slate-500 text-[11px]">
                        {user.lastActive || "—"}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs px-2"
                            onClick={() => {
                              setUserToEditRole(user);
                              setNewSelectedRole(user.role);
                            }}
                          >
                            Change Role
                          </Button>

                          {isPending && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs px-2 text-blue-600"
                              onClick={() => handleResendInvite(user)}
                              leftIcon={<RotateCw className="h-3 w-3" />}
                            >
                              Resend
                            </Button>
                          )}

                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs px-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                            onClick={() => setUserToRemove(user)}
                          >
                            Remove
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dialog 1: Invite User Modal */}
      <InviteUserDialog
        open={isInviteOpen}
        onOpenChange={setIsInviteOpen}
        clientName={client.name}
        clientId={clientId}
        onUserInvited={(newUser) => {
          setUsers([
            ...users,
            {
              id: `usr-${Date.now()}`,
              name: newUser.email.split("@")[0],
              email: newUser.email,
              role: newUser.role,
              status: "Pending Invitation",
              lastActive: "—",
              avatarInitials: newUser.email.charAt(0).toUpperCase(),
            },
          ]);
        }}
      />

      {/* Dialog 2: Change Role Modal */}
      <Dialog
        open={!!userToEditRole}
        onOpenChange={(open) => !open && setUserToEditRole(null)}
      >
        <DialogContent title="Change User Workspace Role">
          <DialogHeader>
            <DialogTitle>Change Workspace Role</DialogTitle>
            <DialogDescription>
              Update permissions for {userToEditRole?.name || userToEditRole?.email} within {client.name}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Select Role
              </label>
              <Select
                value={newSelectedRole}
                onChange={(e) => setNewSelectedRole(e.target.value as ClientRole)}
                className="mt-1"
              >
                <option value="Agency Admin">Agency Admin</option>
                <option value="Agency Manager">Agency Manager</option>
                <option value="Client Admin">Client Admin</option>
                <option value="Client User">Client User</option>
                <option value="Viewer">Viewer</option>
              </Select>
            </div>

            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <span className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-blue-600" />
                <span>{ROLE_DEFINITIONS[newSelectedRole].title}</span>
              </span>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                {ROLE_DEFINITIONS[newSelectedRole].description}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setUserToEditRole(null)}
            >
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleRoleSave}>
              Save Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog 3: Confirmation Dialog for Remove Access */}
      <Dialog
        open={!!userToRemove}
        onOpenChange={(open) => !open && setUserToRemove(null)}
      >
        <DialogContent title="Remove Access Confirmation">
          <DialogHeader>
            <DialogTitle>Remove User Access?</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove access for{" "}
              <strong className="text-slate-900 dark:text-slate-100">
                {userToRemove?.name || userToRemove?.email}
              </strong>
              ?
            </DialogDescription>
          </DialogHeader>

          <p className="text-xs text-slate-600 dark:text-slate-400 py-1">
            This user will immediately lose access to rankings, products, and reports for{" "}
            {client.name}. This action does NOT delete their user account on other client workspaces.
          </p>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setUserToRemove(null)}
              disabled={isRemoving}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              isLoading={isRemoving}
              onClick={handleRemoveConfirm}
            >
              Remove Access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
