"use client";

import { useTranslations } from "next-intl";

import RouteErrorState from "@/components/shared/RouteErrorState";

export default function TransactionsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Transactions");
  const errorT = useTranslations("RouteFeedback.error");

  return (
    <RouteErrorState
      title={t("history.title")}
      description={errorT("description")}
      retryLabel={errorT("retry")}
      onRetry={reset}
      backHref="/home"
      backLabel={errorT("backHome")}
    />
  );
}
