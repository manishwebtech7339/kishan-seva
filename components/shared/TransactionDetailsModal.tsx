"use client";

import Link from "next/link";
import { useCallback, useMemo } from "react";
import { format } from "date-fns";
import { useTranslations } from "next-intl";
 

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { formatCurrency } from "@/lib/formatCurrency";
import type { TransactionScope, TransactionType } from "@/lib/types";
import { Calendar03Icon, Call02Icon, Edit01FreeIcons, FileText, Store03Icon, Tag02Icon, UserCircleIcon, Wallet } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import ImageKitIoTag from "@/components/shared/ImageKitIoTag";

type TransactionDetails = {
  id: string;
  amount: number;
  categoryLabel: string;
  category: string;
  type: TransactionType;
  scope: TransactionScope;
  date: string;
  note: string | null;
  shopName: string | null;
  customerId: string | null;
  customerName: string | null;
  customerPhone: string | null;
  billImageUrl: string | null;
};

type TransactionDetailsModalProps = {
  open: boolean;
  transaction: TransactionDetails | null;
  onOpenChange: (open: boolean) => void;
};

export default function TransactionDetailsModal({
  open,
  transaction,
  onOpenChange,
}: TransactionDetailsModalProps) {
  const t = useTranslations("Transactions");

  const shareText = useMemo(() => {
    if (!transaction) {
      return "";
    }

    return [
      `💳 ${t("history.details.title")}`,
      "",
      `${t("history.details.amount")}: ${formatCurrency({
        amount: transaction.amount,
      })}`,
      `${t("history.details.category")}: ${transaction.categoryLabel}`,
      `${t("history.details.scope")}: ${
        transaction.scope === "shop"
          ? t("scope.shop")
          : t("scope.personal")
      }`,
      `${t("history.details.date")}: ${format(
        new Date(transaction.date),
        "dd MMM yyyy • hh:mm a"
      )}`,
      transaction.shopName
        ? `${t("history.details.shop")}: ${transaction.shopName}`
        : null,
      transaction.customerName
        ? `${t("history.details.customer")}: ${
            transaction.customerName
          }${
            transaction.customerPhone
              ? ` (${transaction.customerPhone})`
              : ""
          }`
        : null,
      transaction.note
        ? `${t("history.details.note")}: ${transaction.note}`
        : null,
      "",
      `#Transaction`,
    ]
      .filter(Boolean)
      .join("\n");
  }, [transaction, t]);

  const handleShare = useCallback(async () => {
    if (!transaction) {
      return;
    }

    try {
      if (navigator.share) {
        await navigator.share({
          title: t("history.details.title"),
          text: shareText,
        });

        return;
      }

      await navigator.clipboard.writeText(shareText);
    } catch {
      // ignore
    }
  }, [shareText, t, transaction]);

  if (!transaction) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-x-hidden border-0 p-0 sm:max-w-lg">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-background to-background" />

          <DialogHeader className="relative space-y-2 px-6 pb-4 pt-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <DialogTitle className="text-xl font-semibold">
                  {t("history.details.title")}
                </DialogTitle>

                <DialogDescription className="mt-1">
                  {t("history.details.description")}
                </DialogDescription>
              </div> 
            </div>
          </DialogHeader>

          <div className="relative px-6 pb-6">
            <div className="rounded-[28px] border bg-background/90 p-5 shadow-sm backdrop-blur">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                    {t("history.details.amount")}
                  </p>

                  <h2 className="mt-2 text-4xl font-bold tracking-tight">
                    {formatCurrency({
                      amount: transaction.amount,
                    })}
                  </h2>
                </div>

                <Badge
                  variant="secondary"
                  className="rounded-full px-3 py-1 text-xs capitalize"
                >
                  {transaction.scope === "shop"
                    ? t("scope.shop")
                    : t("scope.personal")}
                </Badge>
              </div>

              <Separator className="my-5" />

              <div className="space-y-4">
                <DetailRow
                  icon={<HugeiconsIcon icon={Tag02Icon} className="size-4" />}
                  label={t("history.details.category")}
                  value={transaction.categoryLabel}
                />

                <DetailRow
                  icon={<HugeiconsIcon icon={Calendar03Icon} className="size-4" />}
                  label={t("history.details.date")}
                  value={format(
                    new Date(transaction.date),
                    "dd MMM yyyy • hh:mm a"
                  )}
                />

                {transaction.shopName ? (
                  <DetailRow
                    icon={<HugeiconsIcon icon={Store03Icon} className="size-4" />}
                    label={t("history.details.shop")}
                    value={transaction.shopName}
                  />
                ) : null}

                {transaction.customerName ? (
                  <DetailRow
                    icon={<HugeiconsIcon icon={UserCircleIcon} className="size-4" />}
                    label={t("history.details.customer")}
                    value={transaction.customerName}
                  />
                ) : null}

                {transaction.customerPhone ? (
                  <DetailRow
                    icon={<HugeiconsIcon icon={Call02Icon} className="size-4" />}
                    label={t("history.details.phone")}
                    value={transaction.customerPhone}
                  />
                ) : null}

                <DetailRow
                  icon={<HugeiconsIcon icon={Wallet} className="size-4" />}
                  label={t("history.details.scope")}
                  value={
                    transaction.scope === "shop"
                      ? t("scope.shop")
                      : t("scope.personal")
                  }
                />

                <DetailRow
                  icon={<HugeiconsIcon icon={FileText} className="size-4" />}
                  label={t("history.details.note")}
                  value={
                    transaction.note ??
                    t("history.details.emptyNote")
                  }
                  multiline
                />

                {transaction.billImageUrl ? (
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      {t("history.details.billImage")}
                    </p>
                    <a
                      href={transaction.billImageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="relative block aspect-video overflow-hidden rounded-xl border bg-muted"
                    >
                      <ImageKitIoTag
                        src={transaction.billImageUrl}
                        alt={t("history.details.billImage")}
                        fill
                        className="object-cover"
                      />
                    </a>
                  </div>
                ) : null}
              </div>

              <div className="mt-6 grid gap-3">
                {transaction.customerId ? (
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 rounded-2xl text-base font-medium"
                  >
                    <Link href={`/customers/${transaction.customerId}`}>
                      <HugeiconsIcon icon={UserCircleIcon} className="size-4" />
                      {t("history.details.viewCustomer")}
                    </Link>
                  </Button>
                ) : null}

                <Button
                  asChild
                  variant="outline"
                  className="h-12 rounded-2xl text-base font-medium"
                >
                  <Link href={`/transactions/${transaction.id}/edit`}>
                    <HugeiconsIcon icon={Edit01FreeIcons} className="size-4" />
                    {t("history.details.edit")}
                  </Link>
                </Button>

                <Button
                  onClick={handleShare}
                  className="h-12 rounded-2xl text-base font-medium"
                >
                  {t("history.details.sendWhatsapp")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DetailRow({
  icon,
  label,
  value,
  multiline,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </p>

        <p
          className={`mt-1 text-sm text-foreground ${
            multiline ? "leading-6" : "truncate"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}
