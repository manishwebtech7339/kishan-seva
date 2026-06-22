import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { getTranslations } from "next-intl/server";
import {
  ArrowLeft02Icon,
  Calendar03Icon,
  TransactionHistoryIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { checkSession } from "@/db/helper";
import { formatCurrency } from "@/lib/formatCurrency";
import { getContactLedger } from "@/lib/contacts.server";
import { cn } from "@/lib/utils";
import ContactLedgerShareButton from "./ContactLedgerShareButton";

type ContactLedgerPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ContactLedgerPage({
  params,
}: ContactLedgerPageProps) {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  const { id } = await params;
  const [t, transactionT] = await Promise.all([
    getTranslations("Contacts"),
    getTranslations("Transactions"),
  ]);
  const ledger = await getContactLedger(session.user.id, id);

  if (!ledger) {
    notFound();
  }

  const totalGiven = formatCurrency({ amount: ledger.totals.totalGiven });
  const totalReceived = formatCurrency({ amount: ledger.totals.totalReceived });
  const balance = formatCurrency({ amount: ledger.totals.pendingBalance });
  const transactionCount = String(ledger.totals.transactionCount);

  return (
    <MobileContainer contentClassName="pb-5">
      <div className="flex flex-1 flex-col gap-5">
        <Button asChild variant="ghost" className="w-fit px-0">
          <Link href="/contacts">
            <HugeiconsIcon icon={ArrowLeft02Icon} size={18} />
            {t("back")}
          </Link>
        </Button>

        <section className="space-y-3">
          <Badge>{t("ledgerPage.eyebrow")}</Badge>
          <Card>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="grid size-14 shrink-0 place-content-center rounded-2xl bg-primary/10 text-primary">
                  <HugeiconsIcon icon={UserIcon} size={24} />
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="truncate text-2xl">{ledger.contact.name}</h1>
                  <p className="text-muted-foreground">
                    {ledger.contact.phone
                      ? `+91 ${ledger.contact.phone}`
                      : t("noPhone")}
                  </p>
                </div>
                <ContactLedgerShareButton
                  contactName={ledger.contact.name}
                  totalGiven={totalGiven}
                  totalReceived={totalReceived}
                  balance={balance}
                  transactionCount={transactionCount}
                />
              </div>

              {ledger.contact.notes ? (
                <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
                  {ledger.contact.notes}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <LedgerStat
            label={t("ledgerPage.totalGiven")}
            value={totalGiven}
            className="text-destructive"
          />
          <LedgerStat
            label={t("ledgerPage.totalReceived")}
            value={totalReceived}
            className="text-primary"
          />
          <LedgerStat
            label={t("ledgerPage.balance")}
            value={balance}
            className={
              ledger.totals.pendingBalance >= 0
                ? "text-primary"
                : "text-destructive"
            }
          />
          <LedgerStat
            label={t("ledgerPage.transactionCount")}
            value={transactionCount}
          />
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg">{t("ledgerPage.history")}</h2>
            <Button asChild size="sm">
              <Link href="/transactions/new">{t("ledgerPage.addTransaction")}</Link>
            </Button>
          </div>

          {ledger.transactions.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <HugeiconsIcon icon={TransactionHistoryIcon} />
                </EmptyMedia>
                <EmptyTitle>{t("ledgerPage.empty.title")}</EmptyTitle>
                <EmptyDescription>
                  {t("ledgerPage.empty.description")}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="space-y-3">
              {ledger.transactions.map((transaction) => {
                const isIncome = transaction.type === "income";

                return (
                  <Card key={transaction.id} size="sm">
                    <CardContent className="flex items-center gap-3">
                      <div
                        className={cn(
                          "grid size-10 shrink-0 place-content-center rounded-2xl",
                          isIncome
                            ? "bg-primary/10 text-primary"
                            : "bg-destructive/10 text-destructive",
                        )}
                      >
                        <HugeiconsIcon icon={Calendar03Icon} size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate">
                          {transaction.note?.trim() ||
                            transactionT(`categories.${transaction.category}`)}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(transaction.date), "dd MMM yyyy")} ·{" "}
                          {transaction.scope === "shop"
                            ? transactionT("scope.shop")
                            : transactionT("scope.personal")}
                          {transaction.shopName ? ` · ${transaction.shopName}` : ""}
                        </p>
                      </div>
                      <p
                        className={cn(
                          "shrink-0 font-semibold",
                          isIncome ? "text-primary" : "text-destructive",
                        )}
                      >
                        {isIncome ? "+" : "-"}
                        {formatCurrency({ amount: transaction.amount })}
                      </p>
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

function LedgerStat({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <Card size="sm">
      <CardContent>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {label}
        </p>
        <p className={cn("mt-2 text-xl font-bold", className)}>{value}</p>
      </CardContent>
    </Card>
  );
}
