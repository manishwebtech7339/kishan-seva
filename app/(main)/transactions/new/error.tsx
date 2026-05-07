"use client";

import { useTranslations } from "next-intl";

import RouteErrorState from "@/components/shared/RouteErrorState";

export default function NewTransactionError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Transactions");
  const errorT = useTranslations("RouteFeedback.error");

  return (
    <RouteErrorState
      title={t("title")}
      description={errorT("description")}
      retryLabel={errorT("retry")}
      onRetry={reset}
      backHref="/transactions"
      backLabel={errorT("backTransactions")}
    />
  );
}
