import Link from "next/link";
import { format } from "date-fns";
import { getTranslations } from "next-intl/server";
import {
  Add01Icon, 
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
// type AdvisoryTone = "warning" | "important";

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
  totalIncome: number;
  totalExpense: number;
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

// function getAdvisoryTone({
//   shopCount,
//   totalIncome,
//   totalExpense,
//   transactionCount,
// }: {
//   shopCount: number;
//   totalIncome: number;
//   totalExpense: number;
//   transactionCount: number;
// }) {
//   if (transactionCount > 0 && totalExpense > totalIncome) {
//     return "warning" satisfies AdvisoryTone;
//   }

//   if (transactionCount === 0 || shopCount === 0) {
//     return "important" satisfies AdvisoryTone;
//   }

//   return null;
// }

// function getAdvisoryContent(
//   tone: AdvisoryTone,
//   t: Awaited<ReturnType<typeof getTranslations>>,
//   {
//     shopCount,
//     transactionCount,
//   }: {
//     shopCount: number;
//     transactionCount: number;
//   },
// ) {
//   if (tone === "warning") {
//     return {
//       eyebrow: t("dashboard.advisory.warningEyebrow"),
//       title: t("dashboard.advisory.warningTitle"),
//       description: t("dashboard.advisory.warningDescription"),
//     };
//   }

//   if (transactionCount === 0) {
//     return {
//       eyebrow: t("dashboard.advisory.importantEyebrow"),
//       title: t("dashboard.advisory.importantTransactionTitle"),
//       description: t("dashboard.advisory.importantTransactionDescription"),
//     };
//   }

//   return {
//     eyebrow: t("dashboard.advisory.importantEyebrow"),
//     title:
//       shopCount === 0
//         ? t("dashboard.advisory.importantShopTitle")
//         : t("dashboard.advisory.importantTransactionTitle"),
//     description:
//       shopCount === 0
//         ? t("dashboard.advisory.importantShopDescription")
//         : t("dashboard.advisory.importantTransactionDescription"),
//   };
// }

export default async function Home({
  userName,
  shopCount,
  totalIncome,
  totalExpense,
  activityItems,
}: HomeProps) {
  const [tMeta, t, shellT, transactionsT] = await Promise.all([
    getTranslations("Metadata"),
    getTranslations("Home"),
    getTranslations("AppShell.header"),
    getTranslations("Transactions"),
  ]);

  const netBalance = totalIncome - totalExpense;
  const greetingName = getGreetingName(userName, t("dashboard.greetingFallback"));
  // const advisoryTone = getAdvisoryTone({
  //   shopCount,
  //   totalIncome,
  //   totalExpense,
  //   transactionCount: activityItems.length,
  // });
  // const advisory = advisoryTone
  //   ? getAdvisoryContent(advisoryTone, t, {
  //       shopCount,
  //       transactionCount: activityItems.length,
  //     })
  //   : null;
  const shopHelperText =
    shopCount > 0
      ? t("dashboard.quickActions.helperWithShops", { count: shopCount })
      : t("dashboard.quickActions.helperWithoutShops");
  const quickActions = [
    {
      href: "/transactions/new",
      label: t("dashboard.quickActions.addTransaction"),
      icon: Add01Icon,
      variant: "default" as const,
    },
    {
      href: "/transactions",
      label: t("dashboard.quickActions.viewLedger"),
      icon: TransactionHistoryIcon,
      variant: "outline" as const,
    },
    {
      href: "/my-shops",
      label: t("dashboard.quickActions.manageShops"),
      icon: Store04Icon,
      variant: "outline" as const,
    },
    {
      href: "/profile",
      label: t("dashboard.quickActions.editProfile"),
      icon: UserIcon,
      variant: "outline" as const,
    },
  ];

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
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5"
    >
      <div className="flex flex-1 flex-col gap-6">
        <section className="space-y-2 px-1">
          <small className="font-black uppercase tracking-[0.18em] text-primary">
            {t("dashboard.welcome")}
          </small>
          <div className="space-y-2">
            <h1>{t("dashboard.greeting", { name: greetingName })}</h1>
            <p className="text-muted-foreground">{t("dashboard.subtitle")}</p>
          </div>
        </section>

        {/* {advisory ? (
          <Card>
            <CardContent className="flex items-start gap-4">
              <div
                className={cn(
                  "grid size-12 shrink-0 place-content-center rounded-2xl",
                  advisoryTone === "warning" && "bg-destructive/10 text-destructive",
                  advisoryTone === "important" && "bg-secondary/25 text-secondary-foreground",
                )}
              >
                <HugeiconsIcon icon={CloudAngledRainIcon} size={22} />
              </div>

              <div className="space-y-1">
                <small className="font-black uppercase tracking-[0.16em]">
                  {advisory.eyebrow}
                </small>
                <h2 className="text-lg leading-tight">{advisory.title}</h2>
                <p className="text-muted-foreground">{advisory.description}</p>
              </div>
            </CardContent>
          </Card>
        ) : null} */}

        <section className="space-y-3">
          <Card>
            <CardContent>
              <small className="font-semibold uppercase tracking-widest">
                {t("dashboard.summary.net")}
              </small>
              <div className="mt-2 flex items-center gap-3">
                <h2 className={cn("text-3xl" ,   netBalance < 0
                      ? "text-destructive"
                      : "text-primary" )}>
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

          <div className="grid grid-cols-2 gap-3 mt-4">
            <Card className="bg-muted shadow-none">
              <CardContent >
                <small className="font-semibold uppercase tracking-widest">
                  {t("dashboard.summary.expense")}
                </small>
                <h3 className="font-semibold text-destructive">
                  {formatCurrency({ amount: totalExpense })}
                </h3>
              </CardContent>
            </Card>
  <Card className="bg-muted shadow-none">
              <CardContent >
               <small className="font-semibold uppercase tracking-widest">
                  {t("dashboard.summary.income")}
                </small>
               <h3 className="font-semibold text-primary">
                  {formatCurrency({ amount: totalIncome })}
                </h3>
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

          <div className="-mx-1 overflow-x-auto pb-2">
            <div className="flex min-w-max gap-3 px-1">
              {quickActions.map((action) => (
                <Button
                  key={action.href}
                  asChild
                  variant={action.variant} 
                  size={"sm"}
                >
                  <Link href={action.href}>
                    <HugeiconsIcon icon={action.icon} size={18} />
                    {action.label}
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        </section>

        <section className="flex flex-1 flex-col gap-3 px-1">
          <div className="flex items-end justify-between gap-3">
            <div>
              <small className="text-primary uppercase tracking-widest font-medium">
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
                  <Card key={transaction.id} size="sm">
                    <CardContent className="flex items-center gap-3">
                      <div
                        className={cn(
                          "grid size-10 shrink-0 place-content-center rounded-2xl",
                          isIncome ? "bg-primary/10 text-primary" : "bg-secondary/30 text-secondary-foreground",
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
