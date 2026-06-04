import Transactions from "@/app/[locale]/(main)/transactions/Transactions";
import { getUserTransactionHistory } from "@/lib/transactions.server";

type TransactionsHistorySectionProps = {
  userId: string;
};

export default async function TransactionsHistorySection({
  userId,
}: TransactionsHistorySectionProps) {
  const { shops, transactions } = await getUserTransactionHistory(userId);

  return (
    <Transactions
      shops={shops}
      transactions={transactions}
    />
  );
}
