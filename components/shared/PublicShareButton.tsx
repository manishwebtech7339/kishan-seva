"use client";

import { useCallback } from "react";
import { Share08Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

type PublicShareButtonProps = {
  title: string;
  text: string;
  label: string;
  url?: string;
  className?: string;
  iconOnly?: boolean;
};

export default function PublicShareButton({
  title,
  text,
  label,
  url,
  className,
  iconOnly,
}: PublicShareButtonProps) {
  const t = useTranslations("Marketplace.share");

  const handleShare = useCallback(async () => {
    const shareUrl = getShareUrl(url);
    const shareData: ShareData = {
      title,
      text,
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
      toast.success(t("copied"));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      try {
        await copyToClipboard(shareUrl);
        toast.success(t("copied"));
      } catch {
        toast.error(t("failed"));
      }
    }
  }, [text, title, t, url]);

  return (
    <Button
      type="button"
      variant={iconOnly ? "outline" : "secondary"}
      size={iconOnly ? "icon-sm" : "default"}
      className={className}
      onClick={handleShare}
      aria-label={label}
    >
      <HugeiconsIcon icon={Share08Icon} size={iconOnly ? 16 : 18} />
      {iconOnly ? <span className="sr-only">{label}</span> : label}
    </Button>
  );
}

function getShareUrl(url?: string) {
  if (!url) {
    return window.location.href;
  }

  return new URL(url, window.location.origin).toString();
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
