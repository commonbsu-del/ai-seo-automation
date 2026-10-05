"use client";

import * as React from "react";
import { Mail, Shield, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ROLE_DEFINITIONS, type ClientRole } from "@/data/mock-clients";
import { useToast } from "@/components/ui/toast";

export interface InviteUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientName: string;
  clientId?: string;
  onUserInvited?: (user: { email: string; role: ClientRole }) => void;
}

export const InviteUserDialog: React.FC<InviteUserDialogProps> = ({
  open,
  onOpenChange,
  clientName,
  clientId = "wexley",
  onUserInvited,
}) => {
  const { showToast } = useToast();
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState<ClientRole>("Client Admin");
  const [error, setError] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [successEmail, setSuccessEmail] = React.useState<string | null>(null);

  const selectedRoleDef = ROLE_DEFINITIONS[role];

  const handleSend = async () => {
    if (!email.trim()) {
      setError("Email address is required.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please provide a valid email address.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/clients/${clientId}/invitations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), role }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json?.error?.message || "Failed to send invitation");
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      setSuccessEmail(email);
      onUserInvited?.({ email: email.trim(), role });
      showToast({
        title: "Invitation Sent",
        description: `Invitation sent to ${email} with ${role} permissions.`,
        type: "success",
      });

      // reset after brief confirmation
      setTimeout(() => {
        setSuccessEmail(null);
        setEmail("");
        onOpenChange(false);
      }, 1000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to send invitation. Check network connection.";
      setError(message);
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={`Invite User to ${clientName}`}>
        <DialogHeader>
          <DialogTitle>Invite User to {clientName}</DialogTitle>
          <DialogDescription>
            Grant access to this client workspace. User assignments are tied to this client only.
          </DialogDescription>
        </DialogHeader>

        {successEmail ? (
          <div className="py-6 text-center space-y-2">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Invitation sent to {successEmail}
            </p>
            <p className="text-xs text-slate-500">
              The user can now log in and access {clientName} workspace.
            </p>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                User Email
              </label>
              <Input
                placeholder="colleague@example.com"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                leftIcon={<Mail className="h-4 w-4" />}
                error={!!error}
                errorMessage={error}
                className="mt-1"
                autoFocus
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Workspace Role
              </label>
              <Select
                value={role}
                onChange={(e) => setRole(e.target.value as ClientRole)}
                className="mt-1"
              >
                <option value="Agency Admin">Agency Admin</option>
                <option value="Agency Manager">Agency Manager</option>
                <option value="Client Admin">Client Admin</option>
                <option value="Client User">Client User</option>
                <option value="Viewer">Viewer</option>
              </Select>
            </div>

            {/* Role Description Card */}
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/60">
              <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                <Shield className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span>{selectedRoleDef.title}</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                {selectedRoleDef.description}
              </p>
            </div>
          </div>
        )}

        {!successEmail && (
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              onClick={handleSend}
            >
              Send Invitation
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};
