"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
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
import { useToast } from "@/components/ui/Toast";
import { env } from "@/lib/env";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage(): React.JSX.Element {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    setError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${env.appUrl}/auth/reset-password`,
        },
      );
      if (resetError) {
        setError(resetError.message);
        toast.error("Reset request failed", resetError.message);
        return;
      }
      setSent(true);
      toast.success(
        "Recovery email sent",
        "Check your inbox for the password reset link.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-md space-y-6 pb-8">
        <Link
          href="/auth"
          className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-[#FAFAFA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign in
        </Link>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Forgot Password</CardTitle>
            <CardDescription className="mt-0.5">
              Request a Supabase account recovery link via email.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!env.isSupabaseConfigured ? (
              <Alert
                variant="warning"
                title="Supabase credentials required"
                message="Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to send recovery emails."
              />
            ) : null}
            {error ? <Alert variant="error" message={error} /> : null}
            {sent ? (
              <Alert
                variant="success"
                title="Check your email"
                message="If an account exists for that address, a password reset link has been sent."
              />
            ) : null}

            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="space-y-4"
            >
              <Input
                label="Email address"
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!env.isSupabaseConfigured || submitting}
              />
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={submitting}
                disabled={!env.isSupabaseConfigured}
                leftIcon={<Mail className="h-4 w-4" />}
              >
                Send Reset Link
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
