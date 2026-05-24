"use client";

import { useTranslations } from "next-intl";

import RouteErrorState from "@/components/shared/RouteErrorState";

export default function MarketplaceShopError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Marketplace");
  const errorT = useTranslations("RouteFeedback.error");

  return (
    <RouteErrorState
      title={t("detail.shopDetailsTitle")}
      description={errorT("description")}
      retryLabel={errorT("retry")}
      onRetry={reset}
      backHref="/marketplace"
      backLabel={errorT("backMarketplace")}
    />
  );
}
