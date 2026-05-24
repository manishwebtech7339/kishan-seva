"use client";

import { useTranslations } from "next-intl";

import RouteErrorState from "@/components/shared/RouteErrorState";

export default function ProfileLanguageError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Profile");
  const errorT = useTranslations("RouteFeedback.error");

  return (
    <RouteErrorState
      title={t("language.title")}
      description={errorT("description")}
      retryLabel={errorT("retry")}
      onRetry={reset}
      backHref="/profile"
      backLabel={errorT("backProfile")}
    />
  );
}
