import { Suspense } from "react";
import { redirect } from "next/navigation";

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

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <HomePageSession />
    </Suspense>
  );
}

async function HomePageSession() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  if (!(await isUserProfileComplete(session.user))) {
    redirect("/profile?onboarding=true");
  }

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
