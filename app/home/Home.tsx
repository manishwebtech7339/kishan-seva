import Link from "next/link";
import { format } from "date-fns";
import { getTranslations } from "next-intl/server";
import {
  Add01Icon,
  CloudAngledRainIcon,
  CornIcon,
  Notification03Icon,
  Plant01Icon,
  Settings02Icon,
  Store04Icon,
  ToolsIcon,
  TransactionHistoryIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import MobileBottomNavbar from "@/components/shared/MobileBottomNavbar";
import MobileContainer from "@/components/shared/MobileContainer";
import MobileHeaderAvatar from "@/components/shared/MobileHeaderAvatar";
import MobileTopHeader from "@/components/shared/MobileTopHeader";
import { Badge } from "@/components/ui/badge";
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
type AdvisoryTone = "default" | "warning" | "success";

export type HomeTransactionItem = {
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

type HomeProps = {
  userName: string | null | undefined;
  shopCount: number;
  monthlyIncome: number;
  monthlyExpense: number;
  activityItems: HomeTransactionItem[];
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

 

function getGreetingName(name: string | null | undefined, fallback: string) {
  const trimmedName = name?.trim();

  if (!trimmedName) {
    return fallback;
  }

  return trimmedName.split(/\s+/)[0] ?? trimmedName;
}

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

function getAdvisoryTone({
  shopCount,
  monthlyIncome,
  monthlyExpense,
  transactionCount,
}: {
  shopCount: number;
  monthlyIncome: number;
  monthlyExpense: number;
  transactionCount: number;
}) {
  if (transactionCount > 0 && monthlyExpense > monthlyIncome) {
    return "warning" satisfies AdvisoryTone;
  }

  if (shopCount > 0 && monthlyIncome > 0 && monthlyIncome >= monthlyExpense) {
    return "success" satisfies AdvisoryTone;
  }

  return "default" satisfies AdvisoryTone;
}

function getAdvisoryContent(
  tone: AdvisoryTone,
  t: Awaited<ReturnType<typeof getTranslations>>,
) {
  if (tone === "warning") {
    return {
      title: t("dashboard.advisory.warningTitle"),
      description: t("dashboard.advisory.warningDescription"),
    };
  }

  if (tone === "success") {
    return {
      title: t("dashboard.advisory.successTitle"),
      description: t("dashboard.advisory.successDescription"),
    };
  }

  return {
    title: t("dashboard.advisory.defaultTitle"),
    description: t("dashboard.advisory.defaultDescription"),
  };
}

export default async function Home({
  userName,
  shopCount,
  monthlyIncome,
  monthlyExpense,
  activityItems,
}: HomeProps) {
  const [tMeta, t, shellT, transactionsT] = await Promise.all([
    getTranslations("Metadata"),
    getTranslations("Home"),
    getTranslations("AppShell.header"),
    getTranslations("Transactions"),
  ]);

  const netBalance = monthlyIncome - monthlyExpense;
  const greetingName = getGreetingName(userName, t("dashboard.greetingFallback"));
  const advisoryTone = getAdvisoryTone({
    shopCount,
    monthlyIncome,
    monthlyExpense,
    transactionCount: activityItems.length,
  });
  const advisory = getAdvisoryContent(advisoryTone, t);
  const shopHelperText =
    shopCount > 0
      ? t("dashboard.quickActions.helperWithShops", { count: shopCount })
      : t("dashboard.quickActions.helperWithoutShops");

  return (
    <MobileContainer
      header={
        <MobileTopHeader
          title={tMeta("title")}
          leading={
            <MobileHeaderAvatar
              label={tMeta("title")}
              icon={<HugeiconsIcon icon={Plant01Icon} size={18} />}
            />
          }
          actions={
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled
                aria-label={shellT("notifications")}
              >
                <HugeiconsIcon icon={Notification03Icon} size={18} />
              </Button>
              <Button asChild variant="ghost" size="icon-sm">
                <Link href="/profile" aria-label={shellT("settings")}>
                  <HugeiconsIcon icon={Settings02Icon} size={18} />
                </Link>
              </Button>
            </>
          }
        />
      }
      bottomBar={<MobileBottomNavbar />}
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/5 pb-5"
    >
      <div className="flex flex-1 flex-col gap-5">
        <section className="space-y-2 px-1">
          <small className="font-black uppercase tracking-[0.18em] text-primary">
            {t("dashboard.welcome")}
          </small>
          <div className="space-y-2">
            <h1 className="text-3xl">{t("dashboard.greeting", { name: greetingName })}</h1>
            <p className="text-muted-foreground">{t("dashboard.subtitle")}</p>
          </div>
        </section>

        <Card className="rounded-[2rem] border border-border/70 bg-card/95 shadow-sm">
          <CardContent className="flex items-start gap-4 pt-6">
            <div
              className={cn(
                "grid size-12 shrink-0 place-content-center rounded-2xl",
                advisoryTone === "warning" && "bg-destructive/10 text-destructive",
                advisoryTone === "success" && "bg-primary/10 text-primary",
                advisoryTone === "default" && "bg-secondary/25 text-secondary-foreground",
              )}
            >
              <HugeiconsIcon icon={CloudAngledRainIcon} size={22} />
            </div>

            <div className="space-y-1">
              <small className="font-black uppercase tracking-[0.16em]">
                {t("dashboard.advisory.eyebrow")}
              </small>
              <h2 className="text-lg">{advisory.title}</h2>
              <p className="text-muted-foreground">{advisory.description}</p>
            </div>
          </CardContent>
        </Card>

        <section className="space-y-3">
          <Card className="rounded-[2rem] bg-card/95 shadow-sm">
            <CardContent className="pt-6">
              <small className="font-black uppercase tracking-[0.16em]">
                {t("dashboard.summary.net")}
              </small>
              <div className="mt-3 flex items-center gap-3">
                <h2 className="text-4xl">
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
              <p className="mt-2 text-muted-foreground">{t("dashboard.summary.period")}</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Card className="rounded-[1.75rem] bg-destructive/5 shadow-sm">
              <CardContent className="pt-6">
                <small className="font-black uppercase tracking-[0.16em]">
                  {t("dashboard.summary.expense")}
                </small>
                <p className="mt-2 text-2xl font-semibold text-destructive">
                  {formatCurrency({ amount: monthlyExpense })}
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-[1.75rem] bg-primary/5 shadow-sm">
              <CardContent className="pt-6">
                <small className="font-black uppercase tracking-[0.16em]">
                  {t("dashboard.summary.income")}
                </small>
                <p className="mt-2 text-2xl font-semibold text-primary">
                  {formatCurrency({ amount: monthlyIncome })}
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="space-y-3 px-1">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg">{t("dashboard.quickActions.title")}</h2>
              <p className="mt-1 text-muted-foreground">{shopHelperText}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button asChild className="h-12 justify-start rounded-full px-4">
              <Link href="/transactions/new">
                <HugeiconsIcon icon={Add01Icon} size={18} />
                {t("dashboard.quickActions.addTransaction")}
              </Link>
            </Button>

            <Button asChild variant="outline" className="h-12 justify-start rounded-full px-4">
              <Link href="/my-shops">
                <HugeiconsIcon icon={Store04Icon} size={18} />
                {t("dashboard.quickActions.manageShops")}
              </Link>
            </Button>
          </div>
        </section>

        <section className="flex flex-1 flex-col gap-3 px-1">
          <div className="flex items-end justify-between gap-3">
            <div>
              <small className="font-black uppercase tracking-[0.16em]">
                {t("dashboard.activity.eyebrow")}
              </small>
              <h2 className="mt-1 text-lg">{t("dashboard.activity.title")}</h2>
            </div>

            <Button asChild variant="link" className="h-auto px-0 text-sm">
              <Link href="/transactions">{t("dashboard.activity.viewAll")}</Link>
            </Button>
          </div>

          {activityItems.length === 0 ? (
            <Empty className="rounded-[2rem] border-border bg-card/90 px-6 py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <HugeiconsIcon icon={TransactionHistoryIcon} />
                </EmptyMedia>
                <EmptyTitle>{t("dashboard.activity.emptyTitle")}</EmptyTitle>
                <EmptyDescription>{t("dashboard.activity.emptyDescription")}</EmptyDescription>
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
                  <Card key={transaction.id} size="sm" className="rounded-[1.75rem] bg-card/95 shadow-sm">
                    <CardContent className="flex items-center gap-3">
                      <div
                        className={cn(
                          "grid size-12 shrink-0 place-content-center rounded-2xl",
                          isIncome ? "bg-primary/10 text-primary" : "bg-secondary/30 text-secondary-foreground",
                        )}
                      >
                        <HugeiconsIcon icon={icon} size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base">{title}</h3>
                        <p className="mt-1 truncate text-muted-foreground">{meta}</p>
                        <small className="mt-2 block">
                          {format(new Date(transaction.date), "dd MMM yyyy")} | {scopeLabel}
                        </small>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className={cn("text-base font-semibold", isIncome ? "text-primary" : "text-destructive")}>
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
      </div>
    </MobileContainer>
  );
}
