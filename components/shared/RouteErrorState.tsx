"use client";

import Link from "next/link";

import MobileContainer from "@/components/shared/MobileContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type RouteErrorStateProps = {
  title: string;
  description: string;
  retryLabel: string;
  onRetry: () => void;
  backHref?: string;
  backLabel?: string;
};

export default function RouteErrorState({
  title,
  description,
  retryLabel,
  onRetry,
  backHref,
  backLabel,
}: RouteErrorStateProps) {
  return (
    <MobileContainer>
      <div className="flex flex-1 items-center">
        <Card className="w-full">
          <CardContent className="space-y-4 text-center">
            <div className="mx-auto grid size-14 place-content-center rounded-full bg-destructive/10 text-destructive">
              <span className="text-2xl font-semibold">!</span>
            </div>

            <div className="space-y-2">
              <h1>{title}</h1>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>

            <div className="space-y-3">
              <Button type="button" className="w-full" onClick={onRetry}>
                {retryLabel}
              </Button>

              {backHref && backLabel ? (
                <Button asChild variant="outline" className="w-full">
                  <Link href={backHref}>{backLabel}</Link>
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </MobileContainer>
  );
}
