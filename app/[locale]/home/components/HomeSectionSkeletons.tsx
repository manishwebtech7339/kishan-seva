import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function HomeSummarySkeleton() {
  return (
    <section className="space-y-3">
      <Card>
        <CardContent className="space-y-3">
          <Skeleton className="h-3 w-28 rounded-full" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-36 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="h-4 w-32 rounded-full" />
        </CardContent>
      </Card>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {Array.from({ length: 2 }).map((_, index) => (
          <Card key={index} className="bg-muted shadow-none">
            <CardContent className="space-y-3">
              <Skeleton className="h-3 w-24 rounded-full" />
              <Skeleton className="h-7 w-20 rounded-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function HomeQuickActionsSkeleton() {
  return (
    <section className="space-y-3 px-1">
      <div className="space-y-2">
        <Skeleton className="h-6 w-36 rounded-full" />
        <Skeleton className="h-4 w-48 rounded-full" />
      </div>

      <div className="-mx-1 overflow-hidden pb-2">
        <div className="flex gap-3 px-1">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-28 shrink-0 rounded-full" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeActivitySkeleton() {
  return (
    <section className="flex flex-1 flex-col gap-3 px-1">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-3 w-20 rounded-full" />
          <Skeleton className="h-6 w-40 rounded-full" />
        </div>
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>

      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} size="sm">
            <CardContent className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-2xl" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-2/3 rounded-full" />
                <Skeleton className="h-3 w-1/2 rounded-full" />
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
