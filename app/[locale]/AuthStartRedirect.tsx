"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";

type SessionUser = {
  name?: string | null;
  phone?: string | null;
};

function isProfileComplete(user?: SessionUser | null) {
  return Boolean(user?.name?.trim() && user?.phone?.trim());
}

export default function AuthStartRedirect() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending || !session?.user) {
      return;
    }

    const nextPath = isProfileComplete(session.user)
      ? "/home"
      : "/profile?onboarding=true";

    router.replace(localizePathname(nextPath, locale));
  }, [isPending, locale, router, session?.user]);

  return null;
}
