import React from "react";
import { Card, CardContent } from "@/components/ui/Card";

export interface EmptyStateProps {
  readonly icon: React.ReactNode;
  readonly title: string;
  readonly description: string;
  readonly action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps): React.JSX.Element {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-14 text-center">
        <span
          className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.1] bg-[#18181F] text-[#8B5CF6]"
          aria-hidden="true"
        >
          {icon}
        </span>
        <h3 className="mt-4 text-sm font-semibold text-[#FAFAFA]">{title}</h3>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#A1A1AA]">
          {description}
        </p>
        {action ? <div className="mt-5">{action}</div> : null}
      </CardContent>
    </Card>
  );
}
