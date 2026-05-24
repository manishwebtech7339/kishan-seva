import type { SVGProps } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type MarketplaceContactActionsProps = {
  phone: string | null;
  callLabel: string;
  whatsappLabel: string;
  whatsappMessage: string;
  className?: string;
  compact?: boolean;
};

function normalizeContactPhone(phone: string | null) {
  const digits = phone?.replace(/\D/g, "") ?? "";

  if (digits.length === 10) {
    return `91${digits}`;
  }

  if (digits.length === 11 && digits.startsWith("0")) {
    return `91${digits.slice(1)}`;
  }

  return digits;
}

export function getMarketplaceContactHrefs(phone: string | null, whatsappMessage: string) {
  const normalizedPhone = normalizeContactPhone(phone);

  if (!normalizedPhone) {
    return null;
  }

  return {
    call: `tel:+${normalizedPhone}`,
    whatsapp: `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(whatsappMessage)}`,
  };
}

function PhoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M5.7 4.5 8 3.4c.8-.4 1.7-.1 2.1.7l1 2.1c.3.7.2 1.5-.4 2l-1.1.9c.9 1.8 2.4 3.3 4.2 4.2l.9-1.1c.5-.6 1.3-.8 2-.4l2.1 1c.8.4 1.1 1.3.7 2.1l-1.1 2.3c-.3.7-1 1.1-1.8 1.1C10.5 18.3 5.7 13.5 5.7 7.4c0-.8.4-1.5 1-1.8Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WhatsappIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M5.1 18.9 6 15.7A7.2 7.2 0 1 1 8.5 18l-3.4.9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 8.7c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.5 1.1c.1.2.1.4 0 .6l-.4.5c-.1.1-.2.3 0 .5.5.8 1.1 1.4 2 1.9.2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.6-.1l1.2.6c.3.1.4.3.4.5 0 .5-.3 1-.7 1.3-.4.3-.9.5-1.5.4-2.6-.4-5.2-2.5-6-5.1-.2-.5 0-1 .2-1.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function MarketplaceContactActions({
  phone,
  callLabel,
  whatsappLabel,
  whatsappMessage,
  className,
  compact = false,
}: MarketplaceContactActionsProps) {
  const hrefs = getMarketplaceContactHrefs(phone, whatsappMessage);

  if (!hrefs) {
    return null;
  }

  return (
    <div className={cn("grid grid-cols-2 gap-2", className)}>
      <Button asChild variant="outline" size={compact ? "sm" : "default"} className="w-full">
        <a href={hrefs.call} aria-label={callLabel}>
          <PhoneIcon className="size-4" />
          {callLabel}
        </a>
      </Button>
      <Button asChild size={compact ? "sm" : "default"} className="w-full">
        <a href={hrefs.whatsapp} target="_blank" rel="noreferrer" aria-label={whatsappLabel}>
          <WhatsappIcon className="size-4" />
          {whatsappLabel}
        </a>
      </Button>
    </div>
  );
}
