"use client";

import { useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Share08Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";

export default function AppShareButton() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("AppShell.header");

  const handleShare = useCallback(async () => {
    const shareUrl = new URL(
      localizePathname("/home", locale),
      window.location.origin,
    ).toString();
    const shareData: ShareData = {
      title: t("shareTitle"),
      text: t("shareText"),
      url: shareUrl,
    };

    try {
      if (
        navigator.share &&
        (!navigator.canShare || navigator.canShare(shareData))
      ) {
        await navigator.share(shareData);
        return;
      }

      await copyToClipboard(shareUrl);
      toast.success(t("shareCopied"));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      try {
        await copyToClipboard(shareUrl);
        toast.success(t("shareCopied"));
      } catch {
        toast.error(t("shareFailed"));
      }
    }
  }, [locale, t]);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={handleShare}
      aria-label={t("shareApp")}
    >
      <HugeiconsIcon icon={Share08Icon} size={18} />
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
