import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import TransactionsHistorySection from "@/app/[locale]/(main)/transactions/components/TransactionsHistorySection";
import {
  TransactionsHistorySkeleton,
  TransactionsSummarySkeleton,
} from "@/app/[locale]/(main)/transactions/components/TransactionsSectionSkeletons";
import TransactionsShell from "@/app/[locale]/(main)/transactions/components/TransactionsShell";
import TransactionsSummarySection from "@/app/[locale]/(main)/transactions/components/TransactionsSummarySection";
import { checkSession } from "@/db/helper";

export default async function TransactionsPage() {
  console.time("checkSession-trans");

  await connection();

  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }
console.timeEnd("checkSession-trans");

  return <TransactionsPageContent userId={session.user.id} />;
}

async function TransactionsPageContent({ userId }: { userId: string }) {
  return (
    <TransactionsShell>
      <Suspense fallback={<TransactionsSummarySkeleton />}>
        <TransactionsSummarySection userId={userId} />
      </Suspense>

      <Suspense fallback={<TransactionsHistorySkeleton />}>
        <TransactionsHistorySection userId={userId} />
      </Suspense>
    </TransactionsShell>
  );
}
