"use client";

import { useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Facebook02Icon,
  InstagramIcon,
  Share08Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";

const socialLinks = {
  instagram:
    "https://www.instagram.com/kisankalyan.in?igsh=MXVqZjh0ZTQ3NDRyeg==",
  facebook: "https://www.facebook.com/share/14eTgr6vGM6/",
  whatsapp: "https://wa.me/917339928167",
};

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
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("shareAndConnect")}
        >
          <HugeiconsIcon icon={Share08Icon} size={18} />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex items-center gap-2">
          <HugeiconsIcon icon={Share08Icon} size={14} />
          {t("shareAndConnect")}
        </DropdownMenuLabel>

        <DropdownMenuItem asChild>
          <a
            href={socialLinks.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            <HugeiconsIcon icon={InstagramIcon} size={16} />
            {t("instagram")}
          </a>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <a
            href={socialLinks.facebook}
            target="_blank"
            rel="noopener noreferrer"
          >
            <HugeiconsIcon icon={Facebook02Icon} size={16} />
            {t("facebook")}
          </a>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <a
            href={socialLinks.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
          >
            <HugeiconsIcon icon={WhatsappIcon} size={16} />
            {t("whatsappSupport")}
          </a>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleShare}>
          <HugeiconsIcon icon={Share08Icon} size={16} />
          {t("shareApp")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
