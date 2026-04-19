"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Shield01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";

import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import OtpVerifyDialog from "../OtpVerifyDialog";


export default function FarmerAuthPage() {
  const t = useTranslations("AuthPhone");

  const [phone, setPhone] = useState("");
  const [openOtp, setOpenOtp] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (phone.length !== 10) return;

    try {
      setLoading(true);

      // 🔥 TODO: call your API
      // await sendOtp(phone)

      setOpenOtp(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <MobileContainer>
      <>
        <div className="mb-7 text-center">
          <Badge className="mb-6">{t("farmer.badge")}</Badge>
          <h1>{t("common.title")}</h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 grow flex flex-col justify-center-safe"
        >
          <input type="hidden" name="role" value="farmer" />

          <label className="sr-only" htmlFor="phone">
            {t("common.phoneLabel")}
          </label>

          <InputGroup className="h-14 rounded-md bg-input/70">
            <InputGroupAddon align="inline-start" className="ps-4">
              <span className="text-sm font-black">+91</span>
            </InputGroupAddon>

            <InputGroupInput
              id="phone"
              name="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder={t("common.phonePlaceholder")}
              className="h-14 text-base font-semibold placeholder:font-semibold"
            />
          </InputGroup>

          <div className="flex items-start gap-3 px-1">
            <span className="mt-0.5 grid size-5 place-content-center rounded-md bg-primary/10 text-primary">
              <HugeiconsIcon
                aria-hidden="true"
                icon={Shield01Icon}
                size={13}
                strokeWidth={2.5}
              />
            </span>
            <p className="text-xs font-medium text-muted-foreground">
              {t("farmer.helper")}
            </p>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="h-14 w-full rounded-md font-black"
          >
            {loading ? "Sending..." : t("common.sendOtp")}
            <HugeiconsIcon
              aria-hidden="true"
              icon={ArrowRight01Icon}
              size={19}
              strokeWidth={2.25}
              className="ml-2"
            />
          </Button>
        </form>

        <div className="mt-10 flex items-center overflow-hidden rounded-md bg-muted">
          <div className="flex-1 px-5 py-5">
            <h2 className="text-base">{t("farmer.cardTitle")}</h2>
            <p className="mt-2 text-xs font-medium text-muted-foreground">
              {t("farmer.cardText")}
            </p>
          </div>
          <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-l-md">
            <Image
              src="/images/landing-page-banner.jpg"
              alt={t("common.farmImageAlt")}
              fill
              sizes="112px"
              className="object-cover"
            />
            <span className="absolute inset-0 bg-primary/10" />
          </div>
        </div>

        <div className="mt-10 flex items-center justify-center gap-5 text-xs font-black text-muted-foreground">
          <Link href="/start" className="text-primary">
            {t("common.helpCenter")}
          </Link>
          <span className="h-4 w-px bg-border" />
          <Link href="/start">{t("common.privacy")}</Link>
        </div>

        <p className="mt-7 text-center text-[11px] font-medium text-muted-foreground">
          {t("common.terms")}
        </p>

        {/* ✅ OTP POPUP */}
        <OtpVerifyDialog
          open={openOtp}
          onClose={() => setOpenOtp(false)}
          phone={phone}
        />
      </>
    </MobileContainer>
  );
}