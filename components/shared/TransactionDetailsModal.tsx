"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { format } from "date-fns";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
 

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import type { TransactionDetailsDto } from "@/lib/types";
import { Calendar03Icon, Call02Icon, Cancel01Icon, CheckCircle, Edit01FreeIcons, FileText, Share08Icon, Store03Icon, Tag02Icon, UserCircleIcon, Wallet } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import ImageKitIoTag from "@/components/shared/ImageKitIoTag";

export type TransactionDetails = TransactionDetailsDto & {
  categoryLabel: string;
};

type TransactionDetailsModalProps = {
  open: boolean;
  transaction: TransactionDetails | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: (transactionId: string) => void;
  variant?: "details" | "success";
};

export default function TransactionDetailsModal({
  open,
  transaction,
  onOpenChange,
  onDeleted,
  variant = "details",
}: TransactionDetailsModalProps) {
  const t = useTranslations("Transactions");
  const [isDeleting, setIsDeleting] = useState(false);
  const isSuccess = variant === "success";

  const shareText = useMemo(() => {
    if (!transaction) {
      return "";
    }

    const scopeLabel =
      transaction.scope === "shop" ? t("scope.shop") : t("scope.personal");
    const typeLabel =
      transaction.type === "income" ? t("type.income") : t("type.expense");

    return [
      t("history.details.share.header"),
      t("history.details.share.divider"),
      `${t("history.details.share.amount")}: ${formatCurrency({
        amount: transaction.amount,
      })}`,
      `${t("history.details.share.type")}: ${typeLabel}`,
      `${t("history.details.share.category")}: ${transaction.categoryLabel}`,
      `${t("history.details.share.scope")}: ${scopeLabel}`,
      `${t("history.details.share.date")}: ${format(
        new Date(transaction.date),
        "dd MMM yyyy • hh:mm a"
      )}`,
      transaction.shopName
        ? `${t("history.details.share.shop")}: ${transaction.shopName}`
        : null,
      transaction.contactName
        ? `${t("history.details.share.contact")}: ${transaction.contactName}`
        : null,
      transaction.contactPhone
        ? `${t("history.details.share.phone")}: ${transaction.contactPhone}`
        : null,
      transaction.contactPendingBalance !== null
        ? transaction.contactPendingBalance > 0
          ? `${t("history.details.share.youWillGet")}: ${formatCurrency({
              amount: transaction.contactPendingBalance,
            })}`
          : transaction.contactPendingBalance < 0
            ? `${t("history.details.share.youNeedToGive")}: ${formatCurrency({
                amount: Math.abs(transaction.contactPendingBalance),
              })}`
            : t("history.details.share.settled")
        : null,
      transaction.note
        ? `${t("history.details.share.note")}: ${transaction.note}`
        : null,
      "",
      t("history.details.share.divider"),
      t("history.details.share.footer"),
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

  async function handleDelete() {
    if (!transaction) {
      return;
    }

    try {
      setIsDeleting(true);

      const response = await fetch(`/api/users/transactions/${transaction.id}`, {
        method: "DELETE",
      });
      const result = (await response.json().catch(() => null)) as
        | { success?: boolean; message?: string }
        | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || t("toast.deleteFailed"));
      }

      toast.success(t("toast.deleted"));
      onDeleted?.(transaction.id);
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("toast.deleteFailed"),
      );
    } finally {
      setIsDeleting(false);
    }
  }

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
                  {isSuccess
                    ? t("success.title")
                    : t("history.details.title")}
                </DialogTitle>

                <DialogDescription className="mt-1">
                  {isSuccess
                    ? t("success.description")
                    : t("history.details.description")}
                </DialogDescription>
              </div> 
              {isSuccess ? (
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <HugeiconsIcon icon={CheckCircle} size={22} />
                </div>
              ) : null}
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

                {transaction.contactName ? (
                  <DetailRow
                    icon={<HugeiconsIcon icon={UserCircleIcon} className="size-4" />}
                    label={t("history.details.contact")}
                    value={transaction.contactName}
                  />
                ) : null}

                {transaction.contactPhone ? (
                  <DetailRow
                    icon={<HugeiconsIcon icon={Call02Icon} className="size-4" />}
                    label={t("history.details.phone")}
                    value={transaction.contactPhone}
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
                {!isSuccess && transaction.contactId ? (
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 rounded-2xl text-base font-medium"
                  >
                    <Link href={`/contacts/${transaction.contactId}`}>
                      <HugeiconsIcon icon={UserCircleIcon} className="size-4" />
                      {t("history.details.viewContact")}
                    </Link>
                  </Button>
                ) : null}

                {!isSuccess ? (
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
                ) : null}

                <Button
                  onClick={handleShare}
                  className="h-12 rounded-2xl text-base font-medium"
                >
                  <HugeiconsIcon icon={Share08Icon} className="size-4" />
                  {isSuccess
                    ? t("success.share")
                    : t("history.details.sendWhatsapp")}
                </Button>

                {isSuccess ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="h-12 rounded-2xl text-base font-medium"
                    onClick={() => onOpenChange(false)}
                  >
                    {t("success.close")}
                  </Button>
                ) : null}

                {!isSuccess ? (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      className="h-12 rounded-2xl text-base font-medium"
                    >
                      <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
                      {t("history.details.delete")}
                    </Button>
                  </AlertDialogTrigger>

                  <AlertDialogContent size="sm">
                    <AlertDialogHeader>
                      <AlertDialogMedia className="bg-destructive/10 text-destructive">
                        <HugeiconsIcon icon={Cancel01Icon} size={24} />
                      </AlertDialogMedia>
                      <AlertDialogTitle>
                        {t("history.deleteDialog.title")}
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        {t("history.deleteDialog.description")}
                      </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={isDeleting}>
                        {t("history.deleteDialog.cancel")}
                      </AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        disabled={isDeleting}
                        onClick={handleDelete}
                      >
                        {isDeleting
                          ? t("history.deleteDialog.deleting")
                          : t("history.deleteDialog.confirm")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                ) : null}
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
