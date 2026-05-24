"use client";

import { useTranslations } from "next-intl";

import RouteErrorState from "@/components/shared/RouteErrorState";

export default function ProductDetailsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Products");
  const errorT = useTranslations("RouteFeedback.error");

  return (
    <RouteErrorState
      title={t("detail.title")}
      description={errorT("description")}
      retryLabel={errorT("retry")}
      onRetry={reset}
      backHref="/my-shops"
      backLabel={errorT("backShops")}
    />
  );
}
