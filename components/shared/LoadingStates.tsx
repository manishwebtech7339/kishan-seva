import Image from "next/image";

import MobileContainer from "@/components/shared/MobileContainer";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

function PageIntroSkeleton() {
  return (
    <div className="space-y-3 px-1">
      <Skeleton className="h-6 w-24 rounded-full" />
      <div className="space-y-2">
        <Skeleton className="h-8 w-3/4 rounded-full" />
        <Skeleton className="h-4 w-full rounded-full" />
        <Skeleton className="h-4 w-2/3 rounded-full" />
      </div>
    </div>
  );
}

function SummaryGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: 2 }).map((_, index) => (
        <Card key={index} className="shadow-none">
          <CardContent className="space-y-3">
            <Skeleton className="h-3 w-24 rounded-full" />
            <Skeleton className="h-8 w-20 rounded-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ListCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} size="sm">
          <CardContent className="flex items-center gap-3">
            <Skeleton className="size-12 rounded-2xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3 rounded-full" />
              <Skeleton className="h-3 w-1/2 rounded-full" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function FormFieldSkeleton({
  tall = false,
}: {
  tall?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Skeleton className="h-4 w-28 rounded-full" />
      <Skeleton className={tall ? "h-24 w-full rounded-2xl" : "h-12 w-full rounded-2xl"} />
    </div>
  );
}

function FilterRowSkeleton() {
  return (
    <div className="flex gap-2 overflow-hidden px-1">
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-9 w-24 shrink-0 rounded-full" />
      ))}
    </div>
  );
}

export function LandingPageLoadingState() {
  return (
    <MobileContainer>
      <div className="space-y-8">
        <div className="flex flex-col items-center space-y-4 text-center">
          <Skeleton className="h-6 w-28 rounded-full" />
          <div className="space-y-3">
            <Skeleton className="mx-auto h-10 w-56 rounded-full" />
            <Skeleton className="mx-auto h-10 w-48 rounded-full" />
          </div>
          <Skeleton className="h-4 w-full rounded-full" />
          <Skeleton className="h-4 w-3/4 rounded-full" />
        </div>

        <Card className="overflow-hidden border-border/70">
          <CardContent className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-3">
                <Skeleton className="h-4 w-24 rounded-full" />
                <Skeleton className="h-7 w-2/3 rounded-full" />
                <Skeleton className="h-4 w-full rounded-full" />
                <Skeleton className="h-4 w-4/5 rounded-full" />
              </div>

              <div className="grid gap-3">
                <Skeleton className="size-12 rounded-2xl" />
                <Skeleton className="size-12 rounded-2xl" />
                <Skeleton className="size-12 rounded-2xl" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="mx-auto h-3 w-40 rounded-full" />
        </div>
      </div>
    </MobileContainer>
  );
}

export function AuthPhoneLoadingState() {
  return (
    <MobileContainer>
      <div className="space-y-6">
        <PageIntroSkeleton />
        <Card>
          <CardContent className="space-y-4">
            <FormFieldSkeleton />
            <Skeleton className="h-12 w-full rounded-2xl" />
            <Skeleton className="h-4 w-full rounded-full" />
            <Skeleton className="h-4 w-3/4 rounded-full" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-28 rounded-full" />
            <Skeleton className="h-4 w-full rounded-full" />
            <Skeleton className="h-4 w-4/5 rounded-full" />
          </CardContent>
        </Card>
      </div>
    </MobileContainer>
  );
}

export function HomeLoadingState() {
  return (
    <MobileContainer
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5"
    >
      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="grid size-24 place-content-center rounded-[2rem] bg-background/90 shadow-lg ring-1 ring-border/70">
            <Image
              src="/logo.webp"
              alt="Kisan Seva"
              width={56}
              height={56}
              priority
            />
          </div>

          <div className="space-y-2">
            <p className="text-xl font-semibold tracking-tight text-primary">
              Kisan Seva
            </p>
            <div className="flex items-center justify-center text-muted-foreground">
              <Spinner className="size-5" strokeWidth={2.2} />
            </div>
          </div>
        </div>
      </div>
    </MobileContainer>
  );
}

export function MarketplaceLoadingState() {
  return (
    <MobileContainer contentClassName="bg-background pb-5">
      <div className="space-y-5">
        <div className="space-y-4">
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-10 w-full rounded-full" />
        </div>
        <FilterRowSkeleton />
        <ListCardSkeleton count={4} />
      </div>
    </MobileContainer>
  );
}

export function MarketplaceShopLoadingState() {
  return (
    <MobileContainer contentClassName="bg-background pb-5">
      <div className="space-y-5">
        <Card>
          <CardContent className="space-y-4">
            <Skeleton className="h-40 w-full rounded-3xl" />
            <Skeleton className="h-7 w-2/3 rounded-full" />
            <Skeleton className="h-4 w-full rounded-full" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-20 rounded-full" />
              <Skeleton className="h-8 w-24 rounded-full" />
            </div>
          </CardContent>
        </Card>
        <Skeleton className="h-12 w-full rounded-2xl" />
        <ListCardSkeleton count={4} />
      </div>
    </MobileContainer>
  );
}

export function MarketplaceProductLoadingState() {
  return (
    <MobileContainer contentClassName="bg-background pb-5">
      <div className="space-y-5">
        <Skeleton className="h-64 w-full rounded-3xl" />
        <div className="space-y-3">
          <Skeleton className="h-7 w-2/3 rounded-full" />
          <Skeleton className="h-4 w-1/2 rounded-full" />
        </div>
        <SummaryGridSkeleton />
        <Card>
          <CardContent className="space-y-3">
            <Skeleton className="h-5 w-32 rounded-full" />
            <Skeleton className="h-4 w-full rounded-full" />
            <Skeleton className="h-4 w-5/6 rounded-full" />
            <Skeleton className="h-4 w-2/3 rounded-full" />
          </CardContent>
        </Card>
        <ListCardSkeleton count={3} />
      </div>
    </MobileContainer>
  );
}

export function MyShopsLoadingState() {
  return (
    <MobileContainer
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5"
    >
      <div className="space-y-5">
        <PageIntroSkeleton />
        <Skeleton className="h-11 w-full rounded-2xl" />
        <ListCardSkeleton count={2} />
        <Card>
          <CardContent className="space-y-3">
            <Skeleton className="h-5 w-28 rounded-full" />
            <Skeleton className="h-4 w-full rounded-full" />
            <Skeleton className="h-10 w-32 rounded-full" />
          </CardContent>
        </Card>
      </div>
    </MobileContainer>
  );
}

export function ShopFormLoadingState() {
  return (
    <MobileContainer>
      <div className="space-y-5">
        <PageIntroSkeleton />
        <FormFieldSkeleton />
        <FormFieldSkeleton />
        <FormFieldSkeleton tall />
        <FormFieldSkeleton tall />
        <div className="space-y-3 pt-2">
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-10 w-full rounded-2xl" />
        </div>
      </div>
    </MobileContainer>
  );
}

export function ProductsInventoryLoadingState() {
  return (
    <MobileContainer contentClassName="bg-background pb-5">
      <div className="space-y-5">
        <PageIntroSkeleton />
        <Skeleton className="h-12 w-full rounded-2xl" />
        <SummaryGridSkeleton />
        <ListCardSkeleton count={4} />
      </div>
    </MobileContainer>
  );
}

export function ProductFormLoadingState() {
  return (
    <MobileContainer>
      <div className="space-y-5">
        <PageIntroSkeleton />
        <FormFieldSkeleton tall />
        <FormFieldSkeleton />
        <SummaryGridSkeleton />
        <FormFieldSkeleton />
        <FormFieldSkeleton />
        <FormFieldSkeleton tall />
        <div className="space-y-3 pt-2">
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-10 w-full rounded-2xl" />
        </div>
      </div>
    </MobileContainer>
  );
}

export function ProductDetailsLoadingState() {
  return (
    <MobileContainer contentClassName="bg-background pb-5">
      <div className="space-y-5">
        <Skeleton className="h-64 w-full rounded-3xl" />
        <div className="space-y-3">
          <Skeleton className="h-6 w-40 rounded-full" />
          <Skeleton className="h-8 w-2/3 rounded-full" />
          <Skeleton className="h-4 w-1/2 rounded-full" />
        </div>
        <SummaryGridSkeleton />
        <Card>
          <CardContent className="space-y-3">
            <Skeleton className="h-5 w-32 rounded-full" />
            <Skeleton className="h-4 w-full rounded-full" />
            <Skeleton className="h-4 w-5/6 rounded-full" />
          </CardContent>
        </Card>
        <ListCardSkeleton count={2} />
      </div>
    </MobileContainer>
  );
}

export function ProfileLoadingState() {
  return (
    <MobileContainer
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5"
    >
      <div className="space-y-6">
        <Card>
          <CardContent className="flex items-center gap-4">
            <Skeleton className="size-16 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-6 w-2/3 rounded-full" />
              <Skeleton className="h-4 w-1/3 rounded-full" />
            </div>
          </CardContent>
        </Card>

        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-28 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-12 w-full rounded-2xl" />
                <Skeleton className="h-12 w-full rounded-2xl" />
              </div>
            </CardContent>
          </Card>
        ))}

        <Skeleton className="mx-auto h-4 w-32 rounded-full" />
      </div>
    </MobileContainer>
  );
}

export function ProfileFormLoadingState() {
  return (
    <MobileContainer
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5"
    >
      <div className="space-y-5">
        <PageIntroSkeleton />
        <FormFieldSkeleton />
        <FormFieldSkeleton tall />
        <div className="space-y-3 pt-2">
          <Skeleton className="h-12 w-full rounded-2xl" />
        </div>
      </div>
    </MobileContainer>
  );
}

export function ProfileSectionLoadingState() {
  return (
    <MobileContainer
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5"
    >
      <div className="space-y-4">
        <Skeleton className="h-4 w-full rounded-full" />
        <Skeleton className="h-4 w-2/3 rounded-full" />
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-3">
              <Skeleton className="h-5 w-1/2 rounded-full" />
              <Skeleton className="h-4 w-full rounded-full" />
              <Skeleton className="h-4 w-4/5 rounded-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </MobileContainer>
  );
}

export function TransactionsLoadingState() {
  return (
    <MobileContainer>
      <div className="space-y-4">
        <Skeleton className="h-12 w-full rounded-2xl" />
        <SummaryGridSkeleton />
        <FilterRowSkeleton />
        <ListCardSkeleton count={4} />
      </div>
    </MobileContainer>
  );
}

export function TransactionFormLoadingState() {
  return (
    <MobileContainer>
      <div className="space-y-5">
        <PageIntroSkeleton />
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-11 rounded-2xl" />
          <Skeleton className="h-11 rounded-2xl" />
        </div>
        <FormFieldSkeleton />
        <FormFieldSkeleton />
        <FormFieldSkeleton tall />
        <FormFieldSkeleton />
        <FormFieldSkeleton />
        <FormFieldSkeleton tall />
        <Skeleton className="h-12 w-full rounded-2xl" />
      </div>
    </MobileContainer>
  );
}
