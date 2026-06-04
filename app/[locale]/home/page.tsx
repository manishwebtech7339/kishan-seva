import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import Home from "@/app/[locale]/home/Home";
import HomeActivitySection from "@/app/[locale]/home/components/HomeActivitySection";
import HomeIntroSection from "@/app/[locale]/home/components/HomeIntroSection";
import HomeQuickActionsSection from "@/app/[locale]/home/components/HomeQuickActionsSection";
import {
  HomeActivitySkeleton,
  HomeQuickActionsSkeleton,
  HomeSummarySkeleton,
} from "@/app/[locale]/home/components/HomeSectionSkeletons";
import HomeSummarySection from "@/app/[locale]/home/components/HomeSummarySection";
import { checkSession } from "@/db/helper";
import { isUserProfileComplete } from "@/lib/common/auth";

export default async function HomePage() {
  console.time("checkSession");
  await connection();

  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  if (!(await isUserProfileComplete(session.user))) {
    redirect("/profile?onboarding=true");
  }
  console.timeEnd("checkSession");

  return <HomePageContent user={session.user} />;
}

async function HomePageContent({
  user,
}: {
  user: {
    id: string;
    name?: string | null;
  };
}) {
  return (
    <Home>
      <HomeIntroSection userName={user.name} />

      <Suspense fallback={<HomeSummarySkeleton />}>
        <HomeSummarySection userId={user.id} />
      </Suspense>

      <Suspense fallback={<HomeQuickActionsSkeleton />}>
        <HomeQuickActionsSection userId={user.id} />
      </Suspense>

      <Suspense fallback={<HomeActivitySkeleton />}>
        <HomeActivitySection userId={user.id} />
      </Suspense>
    </Home>
  );
}
