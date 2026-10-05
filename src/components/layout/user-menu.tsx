import * as React from "react";
import Link from "next/link";
import { User, Settings, LogOut, ChevronDown, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

export const UserMenu: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn("inline-flex items-center", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <button
            type="button"
            className="flex items-center gap-2 rounded-full p-1 pl-1.5 pr-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white shadow-xs dark:bg-blue-600">
              A
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="font-semibold text-slate-900 dark:text-white leading-tight">
                Akhil
              </span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="right" className="w-56 p-1.5">
          <DropdownMenuLabel className="flex flex-col gap-0.5 pb-2">
            <span className="font-semibold text-slate-900 dark:text-white">Akhil</span>
            <span className="text-[11px] font-normal text-slate-500 font-mono">
              admin@brandsure.example
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

          <Link href="/clients">
            <DropdownMenuItem>
              <Building2 className="h-4 w-4 text-slate-500" />
              <span>Client Workspaces</span>
            </DropdownMenuItem>
          </Link>

          <Link href="/settings">
            <DropdownMenuItem>
              <User className="h-4 w-4 text-slate-500" />
              <span>Profile</span>
            </DropdownMenuItem>
          </Link>

          <Link href="/settings">
            <DropdownMenuItem>
              <Settings className="h-4 w-4 text-slate-500" />
              <span>Settings</span>
            </DropdownMenuItem>
          </Link>

          <DropdownMenuSeparator />

          <Link href="/login">
            <DropdownMenuItem destructive>
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </Link>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
