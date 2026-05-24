"use client";

import { useTranslations } from "next-intl";

import RouteErrorState from "@/components/shared/RouteErrorState";

export default function NewShopError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("ShopManager");
  const errorT = useTranslations("RouteFeedback.error");

  return (
    <RouteErrorState
      title={t("addShop")}
      description={errorT("description")}
      retryLabel={errorT("retry")}
      onRetry={reset}
      backHref="/my-shops"
      backLabel={errorT("backShops")}
    />
  );
}
