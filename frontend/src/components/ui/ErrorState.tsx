import React from "react";
import { AlertOctagon, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";

export interface ErrorStateProps {
  readonly title: string;
  readonly message: string;
  readonly code?: string;
  readonly onRetry?: () => void;
  readonly isRetrying?: boolean;
  readonly action?: React.ReactNode;
}

export function ErrorState({
  title,
  message,
  code,
  onRetry,
  isRetrying = false,
  action,
}: ErrorStateProps): React.JSX.Element {
  return (
    <Card className="border-[#EF4444]/30 bg-[#EF4444]/[0.04]">
      <CardContent className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]"
            aria-hidden="true"
          >
            <AlertOctagon className="h-4 w-4" />
          </span>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-[#FAFAFA]">{title}</h3>
              {code ? <StatusBadge tone="error" label={code} /> : null}
            </div>
            <p className="text-xs leading-relaxed text-[#A1A1AA]">{message}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {action}
          {onRetry ? (
            <Button
              variant="secondary"
              size="sm"
              isLoading={isRetrying}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={onRetry}
            >
              Retry
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
