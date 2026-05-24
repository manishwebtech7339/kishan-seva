"use client";

import { useTranslations } from "next-intl";

import RouteErrorState from "@/components/shared/RouteErrorState";

export default function EditShopError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("AuthProfile");
  const errorT = useTranslations("RouteFeedback.error");
  const title = `${t("shop.editTitle")} ${t("shop.editAccent")}`.trim();

  return (
    <RouteErrorState
      title={title}
      description={errorT("description")}
      retryLabel={errorT("retry")}
      onRetry={reset}
      backHref="/my-shops"
      backLabel={errorT("backShops")}
    />
  );
}
