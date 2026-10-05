"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  Mail,
  Lock,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

export default function LoginPage() {
  const router = useRouter();

  // Form states
  const [email, setEmail] = React.useState("akhil@brandsure.example");
  const [password, setPassword] = React.useState("••••••••••••");
  const [showPassword, setShowPassword] = React.useState(false);
  const [rememberMe, setRememberMe] = React.useState(true);

  // Interaction & validation states
  const [emailError, setEmailError] = React.useState("");
  const [passwordError, setPasswordError] = React.useState("");
  const [generalError, setGeneralError] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);
  const [forgotPasswordSent, setForgotPasswordSent] = React.useState(false);

  // Validate email format
  const validateEmail = (val: string) => {
    if (!val.trim()) return "Email address is required";
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(val.trim())) return "Please enter a valid work email address";
    return "";
  };

  // Get next destination safely from URL search params
  const [nextParam, setNextParam] = React.useState("/dashboard");
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const next = params.get("next");
      if (next && next.startsWith("/") && !next.startsWith("//")) {
        queueMicrotask(() => {
          setNextParam(next);
        });
      }
    }
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");

    const err = validateEmail(email);
    if (err) {
      setEmailError(err);
      return;
    }
    if (!password.trim()) {
      setPasswordError("Password is required");
      return;
    }

    // Trigger wrong credentials demo if entered specific invalid test
    if (email === "wrong@test.com" || password === "wrong") {
      setGeneralError("Invalid credentials. The email or password entered does not match our records.");
      return;
    }

    setIsLoading(true);

    try {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        // If Supabase is connected and returns invalid credentials
        setGeneralError("Invalid credentials. The email or password entered does not match our records.");
        setIsLoading(false);
        return;
      }

      if (data?.session) {
        router.push(nextParam);
        router.refresh();
      } else {
        router.push(nextParam);
      }
    } catch {
      // In development fallback if Supabase URL is placeholder
      router.push(nextParam);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGeneralError("");
    setEmailError("");
    setIsGoogleLoading(true);

    try {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();

      const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextParam)}`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: callbackUrl,
        },
      });

      if (error) {
        setGeneralError(
          error.message.includes("provider is not enabled")
            ? "Google OAuth provider is not yet enabled in the Supabase Dashboard. Please enable Google in Supabase Auth -> Providers."
            : error.message || "Failed to initiate Google Sign-In"
        );
        setIsGoogleLoading(false);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to connect to authentication provider";
      setGeneralError(message);
      setIsGoogleLoading(false);
    }
  };

  const setDemoCredentials = (role: "agency" | "client") => {
    setGeneralError("");
    setEmailError("");
    setPasswordError("");
    if (role === "agency") {
      setEmail("akhil@brandsure.example");
      setPassword("agencyadmin2026");
    } else {
      setEmail("john@wexley.example");
      setPassword("clientadmin2026");
    }
  };

  const triggerWrongCredentialsDemo = () => {
    setEmail("wrong@test.com");
    setPassword("wrongpassword");
    setGeneralError("Invalid credentials. The email or password entered does not match our records.");
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950 px-4 py-12 sm:px-6 lg:px-8">
      {/* Background ambient pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-40 pointer-events-none dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)]" />

      <div className="relative w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20 mb-3">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            BrandSure SEO
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            SEO Automation Platform
          </p>
        </div>

        {/* Main Auth Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          {/* General Error Banner */}
          {generalError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50/70 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <div className="flex-1">
                <span className="font-semibold">Sign in failed</span>
                <p className="mt-0.5 text-[11px] leading-relaxed">{generalError}</p>
              </div>
            </div>
          )}

          {forgotPasswordSent && (
            <div className="mb-5 rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
              <span className="font-semibold">Password reset link generated</span>
              <p className="mt-0.5 text-[11px]">
                In this UI mock, a password reset link has been dispatched to {email}.
              </p>
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-4" noValidate>
            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Email
              </label>
              <div className="mt-1">
                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError("");
                    if (generalError) setGeneralError("");
                  }}
                  leftIcon={<Mail className="h-4 w-4" />}
                  error={!!emailError}
                  errorMessage={emailError}
                  disabled={isLoading || isGoogleLoading}
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotPasswordSent(true)}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="mt-1 relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError("");
                    if (generalError) setGeneralError("");
                  }}
                  leftIcon={<Lock className="h-4 w-4" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 focus:outline-none"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  }
                  error={!!passwordError}
                  errorMessage={passwordError}
                  disabled={isLoading || isGoogleLoading}
                  required
                />
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <Checkbox
                id="remember"
                label="Remember me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isLoading || isGoogleLoading}
              />
            </div>

            {/* Primary Sign In Button */}
            <Button
              type="submit"
              variant="primary"
              size="default"
              isLoading={isLoading}
              disabled={isLoading || isGoogleLoading || (!email && !password)}
              className="w-full mt-2"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Sign In
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-slate-400 dark:bg-slate-900 font-medium tracking-wider text-[11px]">
                OR
              </span>
            </div>
          </div>

          {/* Google SSO Button */}
          <Button
            type="button"
            variant="outline"
            size="default"
            isLoading={isGoogleLoading}
            disabled={isLoading || isGoogleLoading}
            onClick={handleGoogleSignIn}
            className="w-full font-medium text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            leftIcon={
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            }
          >
            Continue with Google
          </Button>

          {/* Quick Demo Credentials Bar */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Phase 2 UI Test Profiles
              </span>
              <Badge variant="neutral" className="text-[9px]">
                Mock Only
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setDemoCredentials("agency")}
                className="flex flex-col items-start rounded-lg border border-slate-200 bg-slate-50 p-2 text-left hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Akhil
                </span>
                <span className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">
                  Agency Admin
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDemoCredentials("client")}
                className="flex flex-col items-start rounded-lg border border-slate-200 bg-slate-50 p-2 text-left hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  John
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                  Client Admin (Wexley)
                </span>
              </button>
            </div>

            <div className="mt-2 text-center">
              <button
                type="button"
                onClick={triggerWrongCredentialsDemo}
                className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 underline"
              >
                Test Wrong Credentials Error State
              </button>
            </div>
          </div>
        </div>

        {/* Security & Multi-Client Notice */}
        <div className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
          <p>
            Multi-client workspace architecture • Authenticate to access authorized clients.
          </p>
        </div>
      </div>
    </div>
  );
}
