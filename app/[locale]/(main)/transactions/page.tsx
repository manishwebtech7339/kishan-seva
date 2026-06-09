import { Suspense } from "react";
import { redirect } from "next/navigation";

import TransactionsHistorySection from "@/app/[locale]/(main)/transactions/components/TransactionsHistorySection";
import {
  TransactionsHistorySkeleton,
} from "@/app/[locale]/(main)/transactions/components/TransactionsSectionSkeletons";
import TransactionsShell from "@/app/[locale]/(main)/transactions/components/TransactionsShell";
import { checkSession } from "@/db/helper";

export default async function TransactionsPage() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  } 

  return <TransactionsPageContent userId={session.user.id} />;
}

async function TransactionsPageContent({ userId }: { userId: string }) {
  return (
    <TransactionsShell>
      <Suspense fallback={<TransactionsHistorySkeleton />}>
        <TransactionsHistorySection userId={userId} />
      </Suspense>
    </TransactionsShell>
  );
}
