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

import { dbConnect } from "@/db";
import { ShopModel, TransactionModel } from "@/db/schemas";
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
import type { TransactionCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

type HomeTransactionItem = {
  id: string;
  category: TransactionCategory;
  type: "income" | "expense";
  scope: "personal" | "shop";
  amount: number;
  date: string;
  note: string | null;
  referenceName: string | null;
  shopName: string | null;
};

type HomeActivitySectionProps = {
  userId: string;
};

const categoryIconMap: Record<TransactionCategory, typeof Plant01Icon> = {
  seeds: Plant01Icon,
  fertilizer: CornIcon,
  food: Store04Icon,
  medical: UserIcon,
  sale: Store04Icon,
  diesel: TransactionHistoryIcon,
  repair: ToolsIcon,
  other: TransactionHistoryIcon,
};

function getTransactionTitle(
  transaction: Pick<HomeTransactionItem, "note" | "referenceName">,
  categoryLabel: string,
) {
  return transaction.note?.trim() || transaction.referenceName?.trim() || categoryLabel;
}

function getTransactionMeta(
  transaction: Pick<HomeTransactionItem, "scope" | "shopName" | "referenceName">,
  scopeLabel: string,
) {
  if (transaction.scope === "shop" && transaction.shopName?.trim()) {
    return transaction.shopName.trim();
  }

  if (transaction.referenceName?.trim()) {
    return transaction.referenceName.trim();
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

  await dbConnect();

  const recentTransactions = await TransactionModel.find({
    userId,
  })
    .sort({ date: -1, createdAt: -1 })
    .limit(4)
    .lean();

  const shopIds = Array.from(
    new Set(
      recentTransactions
        .map((transaction) => transaction.shopId)
        .filter(Boolean)
        .map((shopId) => String(shopId)),
    ),
  );
  const shops =
    shopIds.length > 0
      ? await ShopModel.find({
          ownerId: userId,
          _id: { $in: shopIds },
        })
          .select({ name: 1 })
          .lean()
      : [];

  const shopNameById = new Map(
    shops.map((shop) => [String(shop._id), shop.name] as const),
  );

  const activityItems: HomeTransactionItem[] = recentTransactions.map(
    (transaction) => ({
      id: String(transaction._id),
      category: transaction.category,
      type: transaction.type,
      scope: transaction.scope,
      amount: transaction.amount,
      date: transaction.date.toISOString(),
      note: transaction.note ?? null,
      referenceName: transaction.reference?.name ?? null,
      shopName: transaction.shopId
        ? (shopNameById.get(String(transaction.shopId)) ?? null)
        : null,
    }),
  );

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
