import Transactions from "@/app/[locale]/(main)/transactions/Transactions";
import { getUserTransactionHistory } from "@/lib/transactions.server";

type TransactionsHistorySectionProps = {
  userId: string;
};

export default async function TransactionsHistorySection({
  userId,
}: TransactionsHistorySectionProps) {
  console.time("get-transitions-history");
  const { shops, transactions } = await getUserTransactionHistory(userId);
  console.timeEnd("get-transitions-history");

  return (
    <Transactions
      shops={shops}
      transactions={transactions}
    />
  );
}
