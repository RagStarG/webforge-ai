"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Github,
  KeyRound,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { PageTransition } from "@/components/motion/MotionPrimitives";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { env } from "@/lib/env";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup";

export default function AuthPage(): React.JSX.Element {
  const toast = useToast();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLoadingSession(false);
      return;
    }

    let isMounted = true;
    void supabase.auth.getUser().then(({ data, error: userError }) => {
      if (!isMounted) {
        return;
      }
      if (userError && userError.message !== "Auth session missing!") {
        setError(userError.message);
      }
      setUser(data.user ?? null);
      setLoadingSession(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) {
        setUser(session?.user ?? null);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(signInError.message);
          toast.error("Sign in failed", signInError.message);
          return;
        }
        setSuccessMessage("Signed in successfully.");
        toast.success("Welcome back", "Authenticated with Supabase.");
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${env.appUrl}/dashboard`,
          },
        });
        if (signUpError) {
          setError(signUpError.message);
          toast.error("Sign up failed", signUpError.message);
          return;
        }
        if (data.session) {
          setSuccessMessage("Account created and signed in.");
          toast.success("Account created", "Your session is now active.");
        } else {
          setSuccessMessage(
            "Account created. Check your inbox to verify your email address.",
          );
          toast.info(
            "Email verification required",
            "Check your inbox to confirm your account.",
          );
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleOAuth(provider: "github" | "google"): Promise<void> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${env.appUrl}/dashboard`,
        },
      });
      if (oauthError) {
        setError(oauthError.message);
        toast.error("OAuth sign-in failed", oauthError.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut(scope: "local" | "global"): Promise<void> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return;
    }
    setSubmitting(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const { error: signOutError } = await supabase.auth.signOut({ scope });
      if (signOutError) {
        setError(signOutError.message);
        return;
      }
      setUser(null);
      setSuccessMessage(
        scope === "global"
          ? "Signed out from all devices."
          : "Signed out of this session.",
      );
      toast.info(
        "Signed out",
        scope === "global" ? "All sessions revoked." : "Current session cleared.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-md space-y-6 pb-8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-[#FAFAFA]">
              Authentication
            </h1>
            <StatusBadge
              tone={env.isSupabaseConfigured ? "success" : "warning"}
              label={env.isSupabaseConfigured ? "Supabase Ready" : "Env Needed"}
            />
          </div>
          <p className="text-sm text-[#A1A1AA]">
            Supabase Auth with email verification, OAuth, password recovery, and
            TOTP MFA.
          </p>
        </div>

        {!env.isSupabaseConfigured ? (
          <Alert
            variant="warning"
            title="Supabase credentials required"
            message="Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in frontend/.env.local to enable authentication."
          />
        ) : null}

        {error ? <Alert variant="error" message={error} /> : null}
        {successMessage ? (
          <Alert variant="success" message={successMessage} />
        ) : null}

        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#8B5CF6]" />
              <span>{user ? "Active Session" : "Sign in to WebForge AI"}</span>
            </CardTitle>
            <CardDescription className="mt-0.5">
              {user
                ? "Manage your session, multi-factor authentication, or sign out across devices."
                : "Access your dashboard, PostgreSQL projects, and AI Studio."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {loadingSession ? (
              <div className="space-y-3" aria-busy="true">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : user ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#22C55E]/25 bg-[#09090B]/80 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#22C55E]">
                    <UserCheck className="h-4 w-4" />
                    <span>Authenticated via Supabase</span>
                  </div>
                  <p className="text-sm font-medium text-[#FAFAFA]">
                    {user.email}
                  </p>
                  <p className="font-mono text-[11px] text-[#A1A1AA]">
                    User ID: {user.id}
                  </p>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Link href="/auth/mfa">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      leftIcon={<ShieldCheck className="h-3.5 w-3.5 text-[#06B6D4]" />}
                    >
                      Configure MFA
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    size="sm"
                    isLoading={submitting}
                    leftIcon={<LogOut className="h-3.5 w-3.5" />}
                    onClick={() => void handleSignOut("local")}
                  >
                    Sign out
                  </Button>
                </div>

                <Button
                  variant="danger"
                  size="sm"
                  className="w-full"
                  isLoading={submitting}
                  leftIcon={<ShieldAlert className="h-3.5 w-3.5" />}
                  onClick={() => void handleSignOut("global")}
                >
                  Log out from all devices
                </Button>
              </div>
            ) : (
              <div className="space-y-5">
                <div
                  role="tablist"
                  aria-label="Authentication mode"
                  className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.08] bg-[#09090B] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "signin"}
                    onClick={() => {
                      setMode("signin");
                      setError(null);
                    }}
                    className={`rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                      mode === "signin"
                        ? "bg-[#18181F] text-[#FAFAFA] border border-white/10"
                        : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                    }`}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "signup"}
                    onClick={() => {
                      setMode("signup");
                      setError(null);
                    }}
                    className={`rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                      mode === "signup"
                        ? "bg-[#18181F] text-[#FAFAFA] border border-white/10"
                        : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                    }`}
                  >
                    Create account
                  </button>
                </div>

                <form
                  onSubmit={(e) => void handleSubmit(e)}
                  className="space-y-4"
                >
                  <Input
                    label="Email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={!env.isSupabaseConfigured || submitting}
                  />

                  <Input
                    label="Password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete={
                      mode === "signin" ? "current-password" : "new-password"
                    }
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={!env.isSupabaseConfigured || submitting}
                  />

                  {mode === "signin" ? (
                    <div className="flex justify-end">
                      <Link
                        href="/auth/forgot-password"
                        className="text-xs text-[#A78BFA] hover:text-[#C4B5FD]"
                      >
                        Forgot password?
                      </Link>
                    </div>
                  ) : null}

                  <Button
                    type="submit"
                    variant="accent"
                    className="w-full"
                    isLoading={submitting}
                    disabled={!env.isSupabaseConfigured}
                    leftIcon={<ShieldCheck className="h-4 w-4" />}
                  >
                    {mode === "signin" ? "Sign in" : "Create account"}
                  </Button>
                </form>

                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-white/[0.08]" />
                  </div>
                  <div className="relative flex justify-center text-[11px] uppercase">
                    <span className="bg-[#18181F] px-2 text-[#A1A1AA]">
                      Or continue with OAuth
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!env.isSupabaseConfigured || submitting}
                    leftIcon={<Github className="h-3.5 w-3.5" />}
                    onClick={() => void handleOAuth("github")}
                  >
                    GitHub
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!env.isSupabaseConfigured || submitting}
                    onClick={() => void handleOAuth("google")}
                  >
                    Google
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
