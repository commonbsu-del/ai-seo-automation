"use client";

import * as React from "react";
import { UserPlus, Shield, MoreHorizontal, Mail, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { InviteUserDialog } from "@/components/clients/invite-user-dialog";
import {
  ROLE_DEFINITIONS,
  type ClientRole,
  type ClientUser,
} from "@/data/mock-clients";
import { useToast } from "@/components/ui/toast";

interface UserSettingsTabProps {
  clientName: string;
  users: ClientUser[];
  onUsersChange: (updated: ClientUser[]) => void;
}

export function UserSettingsTab({
  clientName,
  users,
  onUsersChange,
}: UserSettingsTabProps) {
  const { showToast } = useToast();
  const [inviteModalOpen, setInviteModalOpen] = React.useState(false);

  const handleUserInvited = ({ email, role }: { email: string; role: ClientRole }) => {
    const newUser: ClientUser = {
      id: `usr-${Date.now()}`,
      name: email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1),
      email,
      role,
      status: "Pending Invitation",
      lastActive: "—",
      avatarInitials: email.charAt(0).toUpperCase(),
    };

    onUsersChange([...users, newUser]);
  };

  const handleRemoveUser = (userId: string, userName: string) => {
    if (users.length <= 1) {
      showToast({
        title: "Cannot Remove Last User",
        description: "A workspace must have at least one authorized administrator.",
        type: "error",
      });
      return;
    }

    onUsersChange(users.filter((u) => u.id !== userId));
    showToast({
      title: "Access Removed",
      description: `Access to ${clientName} for ${userName} has been revoked.`,
      type: "info",
    });
  };

  const handleRoleChange = (userId: string, newRole: ClientRole) => {
    onUsersChange(
      users.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
    showToast({
      title: "Role Updated",
      description: `Permissions updated to ${newRole}.`,
      type: "success",
    });
  };

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Users with access to {clientName}
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {users.length} members
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Workspace access is client-scoped. Users assigned here have permissions only for {clientName}.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setInviteModalOpen(true)}
          className="gap-1.5 self-start sm:self-auto"
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span>Invite User</span>
        </Button>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200/90 dark:border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200/80 bg-slate-50/80 text-slate-500 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-semibold">User</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Role</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Last Active</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {users.map((user) => {
              const roleDef = ROLE_DEFINITIONS[user.role] || ROLE_DEFINITIONS["Viewer"];
              return (
                <tr
                  key={user.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {/* Name + Initials */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                        {user.avatarInitials || user.name.charAt(0)}
                      </div>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {user.name}
                      </span>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                    {user.email}
                  </td>

                  {/* Role with selector */}
                  <td className="px-4 py-3">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value as ClientRole)}
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <option value="Agency Admin">Agency Admin</option>
                      <option value="Agency Manager">Agency Manager</option>
                      <option value="Client Admin">Client Admin</option>
                      <option value="Client User">Client User</option>
                      <option value="Viewer">Viewer</option>
                    </select>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    {user.status === "Active" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                        <Clock className="h-3 w-3" />
                        <span>Pending</span>
                      </span>
                    )}
                  </td>

                  {/* Last Active */}
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                    {user.lastActive || "—"}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveUser(user.id, user.name)}
                      className="h-7 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/50"
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Invite User Dialog reuse from Phase 2 */}
      <InviteUserDialog
        open={inviteModalOpen}
        onOpenChange={setInviteModalOpen}
        clientName={clientName}
        onUserInvited={handleUserInvited}
      />
    </div>
  );
}
