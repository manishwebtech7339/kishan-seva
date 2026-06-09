import Link from "next/link";
import { format } from "date-fns";
import { getTranslations } from "next-intl/server";
import {
  CornIcon,
  Plant01Icon,
  Store04Icon,
  ToolsIcon,
  TransactionHistoryIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { formatCurrency } from "@/lib/formatCurrency";
import {
  getHomeRecentTransactions,
  type HomeTransactionItem,
} from "@/lib/transactions.server";
import type { TransactionCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

type HomeActivitySectionProps = {
  userId: string;
};

const categoryIconMap: Record<TransactionCategory, typeof Plant01Icon> = {
  seeds: Plant01Icon,
  fertilizer: CornIcon,
  food: Store04Icon,
  clothing: UserIcon,
  household: Store04Icon,
  education: UserIcon,
  medical: UserIcon,
  sale: Store04Icon,
  transport: TransactionHistoryIcon,
  diesel: TransactionHistoryIcon,
  repair: ToolsIcon,
  other: TransactionHistoryIcon,
};

function getTransactionTitle(
  transaction: Pick<HomeTransactionItem, "note" | "contactName">,
  categoryLabel: string,
) {
  return transaction.note?.trim() || transaction.contactName?.trim() || categoryLabel;
}

function getTransactionMeta(
  transaction: Pick<HomeTransactionItem, "scope" | "shopName" | "contactName">,
  scopeLabel: string,
) {
  if (transaction.scope === "shop" && transaction.shopName?.trim()) {
    return transaction.shopName.trim();
  }

  if (transaction.contactName?.trim()) {
    return transaction.contactName.trim();
  }

  return scopeLabel;
}

export default async function HomeActivitySection({
  userId,
}: HomeActivitySectionProps) {
  const [t, transactionsT] = await Promise.all([
    getTranslations("Home"),
    getTranslations("Transactions"),
  ]);
  const activityItems = await getHomeRecentTransactions(userId);

  return (
    <section className="flex flex-1 flex-col gap-3 px-1">
      <div className="flex items-end justify-between gap-3">
        <div>
          <small className="font-medium uppercase tracking-widest text-primary">
            {t("dashboard.activity.eyebrow")}
          </small>
          <h2 className="text-lg">{t("dashboard.activity.title")}</h2>
        </div>

        <Button asChild variant="link" className="h-auto px-0 text-sm">
          <Link href="/transactions">{t("dashboard.activity.viewAll")}</Link>
        </Button>
      </div>

      {activityItems.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HugeiconsIcon icon={TransactionHistoryIcon} />
            </EmptyMedia>
            <EmptyTitle>{t("dashboard.activity.emptyTitle")}</EmptyTitle>
            <EmptyDescription>
              {t("dashboard.activity.emptyDescription")}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild className="w-full">
              <Link href="/transactions/new">{t("dashboard.activity.emptyCta")}</Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="space-y-3">
          {activityItems.map((transaction) => {
            const categoryLabel = transactionsT(`categories.${transaction.category}`);
            const scopeLabel =
              transaction.scope === "shop"
                ? transactionsT("scope.shop")
                : transactionsT("scope.personal");
            const title = getTransactionTitle(transaction, categoryLabel);
            const meta = getTransactionMeta(transaction, scopeLabel);
            const icon = categoryIconMap[transaction.category];
            const isIncome = transaction.type === "income";

            return (
              <Card key={transaction.id} size="sm">
                <CardContent className="flex items-center gap-3">
                  <div
                    className={cn(
                      "grid size-10 shrink-0 place-content-center rounded-2xl",
                      isIncome
                        ? "bg-primary/10 text-primary"
                        : "bg-secondary/30 text-secondary-foreground",
                    )}
                  >
                    <HugeiconsIcon icon={icon} size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-base">{title}</h4>
                    <small className="block">
                      {format(new Date(transaction.date), "dd MMM yyyy")} | {meta}
                    </small>
                  </div>

                  <div className="shrink-0 text-right">
                    <p
                      className={cn(
                        "text-base font-semibold",
                        isIncome ? "text-primary" : "text-destructive",
                      )}
                    >
                      {isIncome ? "+" : "-"}
                      {formatCurrency({ amount: transaction.amount })}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
