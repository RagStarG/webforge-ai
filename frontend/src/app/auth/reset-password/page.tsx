"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound } from "lucide-react";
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

export default function ResetPasswordPage(): React.JSX.Element {
  const router = useRouter();
  const toast = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });
      if (updateError) {
        setError(updateError.message);
        toast.error("Password update failed", updateError.message);
        return;
      }
      toast.success("Password updated", "Redirecting to your dashboard.");
      router.push("/dashboard");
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
          Back to Authentication
        </Link>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Set New Password</CardTitle>
            <CardDescription className="mt-0.5">
              Choose a strong password (minimum 8 characters).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error ? <Alert variant="error" message={error} /> : null}
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="space-y-4"
            >
              <Input
                label="New password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={!env.isSupabaseConfigured || submitting}
              />
              <Input
                label="Confirm password"
                type="password"
                required
                minLength={8}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                disabled={!env.isSupabaseConfigured || submitting}
              />
              <Button
                type="submit"
                variant="accent"
                className="w-full"
                isLoading={submitting}
                disabled={!env.isSupabaseConfigured}
                leftIcon={<KeyRound className="h-4 w-4" />}
              >
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
