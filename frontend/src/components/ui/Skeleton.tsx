import React from "react";

export interface SkeletonProps {
  readonly className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className={`wf-skeleton-shimmer rounded-lg ${className}`}
    />
  );
}

export function DiagnosticsSkeleton(): React.JSX.Element {
  return (
    <div aria-busy="true" aria-label="Loading diagnostics" className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="rounded-xl border border-white/[0.07] bg-[#09090B]/60 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-3 w-40" />
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-white/[0.07] bg-[#09090B]/60 p-4 space-y-3">
        <Skeleton className="h-3.5 w-44" />
        <div className="grid gap-2.5 sm:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProjectCardSkeleton(): React.JSX.Element {
  return (
    <div
      aria-busy="true"
      aria-label="Loading projects"
      className="space-y-3"
    >
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="rounded-xl border border-white/[0.08] bg-[#111116] p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
