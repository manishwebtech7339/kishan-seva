"use client";

import { useCallback } from "react";
import { Share08Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

type ContactLedgerShareButtonProps = {
  contactName: string;
  totalGiven: string;
  totalReceived: string;
  balance: string;
  transactionCount: string;
};

export default function ContactLedgerShareButton({
  contactName,
  totalGiven,
  totalReceived,
  balance,
  transactionCount,
}: ContactLedgerShareButtonProps) {
  const t = useTranslations("Contacts.ledgerPage.share");

  const shareText = [
    t("title", { name: contactName }),
    t("totalGiven", { amount: totalGiven }),
    t("totalReceived", { amount: totalReceived }),
    t("balance", { amount: balance }),
    t("transactionCount", { count: transactionCount }),
  ].join("\n");

  const handleShare = useCallback(async () => {
    const shareData: ShareData = {
      title: t("title", { name: contactName }),
      text: shareText,
    };

    try {
      if (
        navigator.share &&
        (!navigator.canShare || navigator.canShare(shareData))
      ) {
        await navigator.share(shareData);
        return;
      }

      await copyToClipboard(shareText);
      toast.success(t("copied"));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      try {
        await copyToClipboard(shareText);
        toast.success(t("copied"));
      } catch {
        toast.error(t("failed"));
      }
    }
  }, [contactName, shareText, t]);

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="shrink-0"
      onClick={handleShare}
      aria-label={t("label")}
    >
      <HugeiconsIcon icon={Share08Icon} size={16} />
      {t("label")}
    </Button>
  );
}

async function copyToClipboard(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.left = "-9999px";
  document.body.appendChild(textArea);
  textArea.select();

  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(textArea);
  }
}
