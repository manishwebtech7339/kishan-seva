import { startOfMonth } from "date-fns";
import { getTranslations } from "next-intl/server";

import { dbConnect } from "@/db";
import { TransactionModel } from "@/db/schemas";
import { formatCurrency } from "@/lib/formatCurrency";

type TransactionsSummarySectionProps = {
  userId: string;
};

export default async function TransactionsSummarySection({
  userId,
}: TransactionsSummarySectionProps) {
  const t = await getTranslations("Transactions");

  await dbConnect();

  const transactions = await TransactionModel.find({
    userId,
    date: { $gte: startOfMonth(new Date()) },
  })
    .select({ type: 1, amount: 1 })
    .lean();

  const monthlySummary = transactions.reduce(
    (summary, transaction) => {
      if (transaction.type === "income") {
        summary.income += transaction.amount;
      } else {
        summary.expense += transaction.amount;
      }

      return summary;
    },
    {
      income: 0,
      expense: 0,
    },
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
