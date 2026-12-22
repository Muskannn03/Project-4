export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12" role="status">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
      <p className="mt-3 text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 animate-pulse rounded-full bg-slate-200" />
            <div className="space-y-2">
              <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-48 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
          <div className="hidden h-4 w-28 animate-pulse rounded bg-slate-200 sm:block" />
          <div className="h-6 w-16 animate-pulse rounded-full bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
