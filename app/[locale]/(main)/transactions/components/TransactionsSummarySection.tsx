import { startOfMonth } from "date-fns";
import { getTranslations } from "next-intl/server";

import { formatCurrency } from "@/lib/formatCurrency";
import { getUserMonthlyTransactionSummary } from "@/lib/transactions.server";

type TransactionsSummarySectionProps = {
  userId: string;
};

export default async function TransactionsSummarySection({
  userId,
}: TransactionsSummarySectionProps) {
  const t = await getTranslations("Transactions");
  const monthlySummary = await getUserMonthlyTransactionSummary(
    userId,
    startOfMonth(new Date()).toISOString(),
  );

  return (
    <div className="grid grid-cols-2 gap-3">
      <section className="rounded-[1.15rem] bg-primary px-4 py-4 text-primary-foreground">
        <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-primary-foreground/70">
          {t("history.monthlyIncome")}
        </p>
        <p className="mt-2 text-2xl leading-none font-bold">
          {formatCurrency({ amount: monthlySummary.income })}
        </p>
      </section>

      <section className="rounded-[1.15rem] bg-secondary px-4 py-4 text-secondary-foreground">
        <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-secondary-foreground/75">
          {t("history.monthlyExpense")}
        </p>
        <p className="mt-2 text-2xl leading-none font-bold">
          {formatCurrency({ amount: monthlySummary.expense })}
        </p>
      </section>
    </div>
  );
}
