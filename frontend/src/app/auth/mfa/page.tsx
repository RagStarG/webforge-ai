"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Trash2 } from "lucide-react";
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
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { env } from "@/lib/env";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface MfaFactorItem {
  readonly id: string;
  readonly friendly_name?: string;
  readonly status: string;
}

export default function MfaPage(): React.JSX.Element {
  const toast = useToast();
  const [factors, setFactors] = useState<readonly MfaFactorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [pendingFactorId, setPendingFactorId] = useState<string | null>(null);
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState("");

  const loadFactors = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data, error: listError } = await supabase.auth.mfa.listFactors();
      if (listError) {
        setError(listError.message);
        return;
      }
      setFactors(data?.totp ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFactors();
  }, [loadFactors]);

  async function handleEnroll(): Promise<void> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return;
    }
    setEnrolling(true);
    setError(null);
    try {
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "WebForge Authenticator",
      });
      if (enrollError || !data) {
        setError(enrollError?.message ?? "Failed to start MFA enrollment.");
        return;
      }
      setPendingFactorId(data.id);
      setQrSvg(data.totp.qr_code);
    } finally {
      setEnrolling(false);
    }
  }

  async function handleVerify(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !pendingFactorId) {
      return;
    }
    setEnrolling(true);
    setError(null);
    try {
      const { error: verifyError } =
        await supabase.auth.mfa.challengeAndVerify({
          factorId: pendingFactorId,
          code: verifyCode.trim(),
        });
      if (verifyError) {
        setError(verifyError.message);
        return;
      }
      setPendingFactorId(null);
      setQrSvg(null);
      setVerifyCode("");
      toast.success("MFA Enabled", "TOTP factor verified and active.");
      await loadFactors();
    } finally {
      setEnrolling(false);
    }
  }

  async function handleUnenroll(factorId: string): Promise<void> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return;
    }
    const { error: unenrollError } = await supabase.auth.mfa.unenroll({
      factorId,
    });
    if (unenrollError) {
      toast.error("Failed to remove factor", unenrollError.message);
      return;
    }
    toast.info("MFA factor removed");
    await loadFactors();
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-lg space-y-6 pb-8">
        <Link
          href="/auth"
          className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-[#FAFAFA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Authentication
        </Link>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#06B6D4]" />
              Multi-Factor Authentication (TOTP)
            </CardTitle>
            <CardDescription className="mt-0.5">
              Protect your WebForge AI account with an authenticator app.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {!env.isSupabaseConfigured ? (
              <Alert
                variant="warning"
                title="Supabase credentials required"
                message="Configure Supabase Auth environment variables and sign in before enrolling TOTP MFA."
              />
            ) : null}

            {error ? <Alert variant="error" message={error} /> : null}

            {!loading && factors.length > 0 ? (
              <div className="space-y-2.5">
                {factors.map((factor) => (
                  <div
                    key={factor.id}
                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#09090B] px-4 py-3"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[#FAFAFA]">
                        {factor.friendly_name ?? "TOTP Authenticator"}
                      </p>
                      <StatusBadge
                        tone={factor.status === "verified" ? "success" : "warning"}
                        label={factor.status}
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Trash2 className="h-3.5 w-3.5 text-[#EF4444]" />}
                      onClick={() => void handleUnenroll(factor.id)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}

            {qrSvg && pendingFactorId ? (
              <form
                onSubmit={(e) => void handleVerify(e)}
                className="space-y-4 rounded-xl border border-white/[0.1] bg-[#09090B] p-4"
              >
                <p className="text-xs text-[#A1A1AA]">
                  Scan this QR code with your authenticator app and enter the
                  6-digit verification code.
                </p>
                <div
                  className="mx-auto w-40 rounded-lg bg-white p-2"
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
                <Input
                  label="6-digit code"
                  required
                  placeholder="123456"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="accent"
                  className="w-full"
                  isLoading={enrolling}
                >
                  Verify &amp; Activate MFA
                </Button>
              </form>
            ) : (
              <Button
                variant="primary"
                className="w-full"
                isLoading={enrolling}
                disabled={!env.isSupabaseConfigured}
                onClick={() => void handleEnroll()}
              >
                Enroll New TOTP Authenticator
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
