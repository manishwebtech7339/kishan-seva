import Transactions from "@/app/[locale]/(main)/transactions/Transactions";
import {
  getCurrentTransactionMonthRange,
  getUserTransactionHistory,
} from "@/lib/transactions.server";

type TransactionsHistorySectionProps = {
  userId: string;
};

export default async function TransactionsHistorySection({
  userId,
}: TransactionsHistorySectionProps) {
  const initialMonthRange = getCurrentTransactionMonthRange();
  const { shops, transactions } = await getUserTransactionHistory(
    userId,
    initialMonthRange,
  );

  return (
    <Transactions
      initialFromMonth={initialMonthRange.fromMonth}
      initialToMonth={initialMonthRange.toMonth}
      shops={shops}
      transactions={transactions}
    />
  );
}
