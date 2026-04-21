"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Shield01Icon } from "@hugeicons/core-free-icons";

import OtpVerifyDialog from "@/app/(main)/auth/OtpVerifyDialog";
import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  createPhoneAuthSchema,
  type PhoneAuthFormValues,
} from "@/lib/formSchemas";

type AuthRole = "farmer" | "shop";

const OTP_RESEND_SECONDS = 60;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function AuthPhoneFlow({ role }: { role: AuthRole }) {
  const t = useTranslations("AuthPhone");
  const v = useTranslations("AuthPhone.validation");
  const router = useRouter();
  const [isOtpOpen, setIsOtpOpen] = useState(false);
  const [activePhone, setActivePhone] = useState("");
  const [resendCountdown, setResendCountdown] = useState(0);

  const schema = useMemo(() => createPhoneAuthSchema(v), [v]);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<PhoneAuthFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      phone: "",
    },
    mode: "onBlur",
  });

  useEffect(() => {
    if (!isOtpOpen || resendCountdown <= 0) return;

    const timer = window.setTimeout(() => {
      setResendCountdown((current) => current - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [isOtpOpen, resendCountdown]);

  async function sendOtp(values: PhoneAuthFormValues) {
    await wait(500);
    setActivePhone(values.phone);
    setIsOtpOpen(true);
    setResendCountdown(OTP_RESEND_SECONDS);
  }

  async function verifyOtp() {
    await wait(500);
    router.push(`/auth/${role}/profile`);
  }

  async function resendOtp() {
    await wait(400);
    setResendCountdown(OTP_RESEND_SECONDS);
  }

  return (
    <MobileContainer>
      <>
        <div className="mb-7 text-center">
          <Badge className="mb-6">{t(`${role}.badge`)}</Badge>
          <h1>{t("common.title")}</h1>
        </div>

        <form
          onSubmit={handleSubmit(sendOtp)}
          className="flex grow flex-col justify-center-safe space-y-4"
          noValidate
        >
          <Controller
            name="phone"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel className="sr-only" htmlFor="phone">
                  {t("common.phoneLabel")}
                </FieldLabel>
                <FieldContent>
                  <InputGroup className="h-14 rounded-md bg-input/70">
                    <InputGroupAddon align="inline-start" className="ps-4">
                      <span className="text-sm font-black">+91</span>
                    </InputGroupAddon>

                    <InputGroupInput
                      id="phone"
                      name={field.name}
                      value={field.value}
                      onBlur={field.onBlur}
                      onChange={(event) => {
                        const value = event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10);
                        field.onChange(value);
                      }}
                      ref={field.ref}
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      placeholder={t("common.phonePlaceholder")}
                      className="h-14 text-base font-semibold placeholder:font-semibold"
                    />
                  </InputGroup>

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </FieldContent>
              </Field>
            )}
          />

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
              {t(`${role}.helper`)}
            </p>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-14 w-full rounded-md font-black"
          >
            {isSubmitting ? t("common.sendingOtp") : t("common.sendOtp")}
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
            <h2 className="text-base">{t(`${role}.cardTitle`)}</h2>
            <p className="mt-2 text-xs font-medium text-muted-foreground">
              {t(`${role}.cardText`)}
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

        <OtpVerifyDialog
          open={isOtpOpen}
          onOpenChange={setIsOtpOpen}
          phone={activePhone}
          resendCountdown={resendCountdown}
          onResend={resendOtp}
          onVerified={verifyOtp}
        />
      </>
    </MobileContainer>
  );
}
