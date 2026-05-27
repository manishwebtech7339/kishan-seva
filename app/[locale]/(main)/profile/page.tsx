import packageJson from "@/package.json";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import ProfileDetailsForm from "@/app/[locale]/(main)/profile/ProfileDetailsForm";
import ProfileSettingsView from "@/app/[locale]/(main)/profile/ProfileSettingsView";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel } from "@/db/schemas";
import { isUserProfileComplete } from "@/lib/common/auth";
import type { AppLocale } from "@/lib/i18n/config";

type ProfilePageProps = {
  searchParams: Promise<{
    onboarding?: string;
  }>;
};

export default function ProfilePage({ searchParams }: ProfilePageProps) {
  return (
    <Suspense fallback={null}>
      <ProfilePageSession searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfilePageSession({ searchParams }: ProfilePageProps) {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  return <ProfilePageContent searchParams={searchParams} user={session.user} />;
}

async function ProfilePageContent({
  searchParams,
  user,
}: {
  searchParams: Promise<{
    onboarding?: string;
  }>;
  user: {
    id: string;
    phone: string;
    name?: string | null;
    address?: string | null;
  };
}) {
  const [{ onboarding }, locale] = await Promise.all([searchParams, getLocale()]);
  const isOnboarding = onboarding === "true";
  const isProfileComplete = await isUserProfileComplete(user);

  if (isOnboarding || !isProfileComplete) {
    return <ProfileDetailsForm phone={user.phone} mode="onboarding" />;
  }

  await dbConnect();

  const shopCount = await ShopModel.countDocuments({
    ownerId: user.id,
  });

  return (
    <ProfileSettingsView
      user={{
        name: user.name,
        phone: user.phone,
      }}
      shopCount={shopCount}
      locale={locale as AppLocale}
      appVersion={packageJson.version}
    />
  );
}
