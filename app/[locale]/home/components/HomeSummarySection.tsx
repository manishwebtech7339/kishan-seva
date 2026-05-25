import { getTranslations } from "next-intl/server";

import { dbConnect } from "@/db";
import { TransactionModel } from "@/db/schemas";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/formatCurrency";
import { cn } from "@/lib/utils";

type HomeSummarySectionProps = {
  userId: string;
};

export default async function HomeSummarySection({
  userId,
}: HomeSummarySectionProps) {
  const t = await getTranslations("Home");

  await dbConnect();

  const transactions = await TransactionModel.find({
    userId,
  })
    .select({ type: 1, amount: 1 })
    .lean();

  const totalSummary = transactions.reduce(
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

  const netBalance = totalSummary.income - totalSummary.expense;

  return (
    <section className="space-y-3">
      <Card>
        <CardContent>
          <small className="font-semibold uppercase tracking-widest">
            {t("dashboard.summary.net")}
          </small>
          <div className="mt-2 flex items-center gap-3">
            <h2
              className={cn(
                "text-3xl",
                netBalance < 0 ? "text-destructive" : "text-primary",
              )}
            >
              {formatCurrency({ amount: netBalance })}
            </h2>
            <Badge
              variant={
                netBalance < 0
                  ? "destructive"
                  : netBalance > 0
                    ? "default"
                    : "secondary"
              }
              className="h-6 px-2.5"
            >
              {netBalance > 0
                ? t("dashboard.summary.statusProfit")
                : netBalance < 0
                  ? t("dashboard.summary.statusLoss")
                  : t("dashboard.summary.statusNeutral")}
            </Badge>
          </div>
          <p className="text-muted-foreground">{t("dashboard.summary.period")}</p>
        </CardContent>
      </Card>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Card className="bg-muted shadow-none">
          <CardContent>
            <small className="font-semibold uppercase tracking-widest">
              {t("dashboard.summary.expense")}
            </small>
            <h3 className="font-semibold text-destructive">
              {formatCurrency({ amount: totalSummary.expense })}
            </h3>
          </CardContent>
        </Card>
        <Card className="bg-muted shadow-none">
          <CardContent>
            <small className="font-semibold uppercase tracking-widest">
              {t("dashboard.summary.income")}
            </small>
            <h3 className="font-semibold text-primary">
              {formatCurrency({ amount: totalSummary.income })}
            </h3>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
