import packageJson from "@/package.json";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import ProfileDetailsForm from "@/app/(main)/profile/ProfileDetailsForm";
import ProfileSettingsView from "@/app/(main)/profile/ProfileSettingsView";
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

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  const [{ onboarding }, locale] = await Promise.all([searchParams, getLocale()]);
  const isOnboarding = onboarding === "true";
  const isProfileComplete = isUserProfileComplete(session.user);

  if (isOnboarding || !isProfileComplete) {
    return <ProfileDetailsForm phone={session.user.phone} mode="onboarding" />;
  }

  await dbConnect();

  const shopCount = await ShopModel.countDocuments({
    ownerId: session.user.id,
  });

  return (
    <ProfileSettingsView
      user={{
        name: session.user.name,
        phone: session.user.phone,
      }}
      shopCount={shopCount}
      locale={locale as AppLocale}
      appVersion={packageJson.version}
    />
  );
}
