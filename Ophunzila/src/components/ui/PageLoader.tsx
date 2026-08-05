export function PageLoader() {
  return (
    <div className="min-h-screen bg-background flex animate-pulse">
      <div className="hidden lg:flex flex-col w-56 bg-card border-r border-border shrink-0">
        <div className="px-5 py-5 border-b border-border">
          <div className="h-8 bg-muted rounded-lg w-3/4" />
        </div>
        <div className="flex-1 px-3 py-4 space-y-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-9 bg-muted rounded-lg" />
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-16 bg-card border-b border-border" />
        <div className="flex-1 p-4 lg:p-6 space-y-4">
          <div className="h-6 bg-muted rounded-lg w-48" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 bg-muted rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-48 bg-muted rounded-xl" />
            <div className="h-48 bg-muted rounded-xl" />
          </div>
          <div className="h-56 bg-muted rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="animate-pulse space-y-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="h-20 bg-muted rounded-xl" />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="animate-pulse bg-card rounded-xl border border-border overflow-hidden">
      <div className="h-10 bg-muted/60 border-b border-border" />
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="h-14 border-b border-border last:border-0 px-4 flex items-center gap-3">
          <div className="h-4 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-1/4 ml-auto" />
        </div>
      ))}
    </div>
  );
}
