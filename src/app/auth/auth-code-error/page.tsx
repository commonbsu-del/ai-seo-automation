import Link from "next/link";
import { AlertCircle, ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AuthCodeErrorPage() {
  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="relative w-full max-w-md text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20 mb-3">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          BrandSure SEO
        </h1>
        <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          Authentication Error
        </p>

        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none text-left">
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50/70 p-3.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 mb-5">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
            <div>
              <span className="font-semibold block text-sm">Authentication Failed</span>
              <p className="mt-1 text-[11px] leading-relaxed">
                The verification code was invalid, expired, or the OAuth provider returned an error.
                Please try signing in again.
              </p>
            </div>
          </div>

          <Link href="/login" className="w-full block">
            <Button
              variant="primary"
              size="default"
              className="w-full"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Back to Login
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
