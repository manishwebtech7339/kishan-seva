"use client";

import { FirebaseError } from "firebase/app";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Shield01Icon } from "@hugeicons/core-free-icons";
import {
  type ConfirmationResult,
  type RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut,
} from "firebase/auth";
import { toast } from "sonner";

import OtpVerifyDialog from "@/app/[locale]/(main)/auth/OtpVerifyDialog";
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
import { firebaseAuth } from "@/lib/firebase";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";
import {
  canRequestNotificationPermission,
  readNotificationPermissionStatus,
  requestNotificationPermission,
} from "@/lib/notificationPermission";

type AuthIntent = "get-started" | "login";

const OTP_RESEND_SECONDS = 60;
const OTP_COOLDOWN_STORAGE_PREFIX = "kishan-seva:otp-cooldown:";

function getOtpCooldownStorageKey(phone: string) {
  return `${OTP_COOLDOWN_STORAGE_PREFIX}${phone}`;
}

function readOtpCooldownSeconds(phone: string) {
  if (typeof window === "undefined" || !phone.trim()) {
    return 0;
  }

  const storedValue = window.localStorage.getItem(getOtpCooldownStorageKey(phone));

  if (!storedValue) {
    return 0;
  }

  const expiresAt = Number(storedValue);

  if (!Number.isFinite(expiresAt)) {
    window.localStorage.removeItem(getOtpCooldownStorageKey(phone));
    return 0;
  }

  const remainingMs = expiresAt - Date.now();

  if (remainingMs <= 0) {
    window.localStorage.removeItem(getOtpCooldownStorageKey(phone));
    return 0;
  }

  return Math.ceil(remainingMs / 1000);
}

function persistOtpCooldown(phone: string) {
  if (typeof window === "undefined" || !phone.trim()) {
    return;
  }

  window.localStorage.setItem(
    getOtpCooldownStorageKey(phone),
    String(Date.now() + OTP_RESEND_SECONDS * 1000),
  );
}

export default function AuthPhoneFlow({ intent }: { intent: AuthIntent }) {
  const t = useTranslations("AuthPhone");
  const v = useTranslations("AuthPhone.validation");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const [isOtpOpen, setIsOtpOpen] = useState(false);
  const [activePhone, setActivePhone] = useState("");
  const [resendCountdown, setResendCountdown] = useState(0);
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult | null>(null);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);
  const otpRequestInFlightRef = useRef(false);
  const recaptchaTriggerId = `${intent}-otp-submit`;

  const schema = useMemo(() => createPhoneAuthSchema(v), [v]);
  const {
    control,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm<PhoneAuthFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      phone: "",
    },
    mode: "onBlur",
  });
  const watchedPhone = watch("phone");

  useEffect(() => {
    if (!isOtpOpen || resendCountdown <= 0) return;

    const timer = window.setTimeout(() => {
      setResendCountdown((current) => current - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [isOtpOpen, resendCountdown]);

  useEffect(() => {
    if (!isOtpOpen || !activePhone) {
      return;
    }

    setResendCountdown(readOtpCooldownSeconds(activePhone));
  }, [activePhone, isOtpOpen]);

  useEffect(() => {
    if (!watchedPhone.trim()) {
      return;
    }

    const remainingSeconds = readOtpCooldownSeconds(watchedPhone);

    if (remainingSeconds > 0 && activePhone === watchedPhone) {
      setResendCountdown(remainingSeconds);
    }
  }, [activePhone, watchedPhone]);

  useEffect(() => {
    return () => {
      recaptchaVerifierRef.current?.clear();
      recaptchaVerifierRef.current = null;
    };
  }, []);

  function getOtpRequestErrorMessage(error: unknown) {
    if (error instanceof FirebaseError) {
      if (
        error.code === "auth/invalid-app-credential" ||
        error.code === "auth/app-not-authorized" ||
        error.code === "auth/unauthorized-domain" ||
        error.code === "auth/captcha-check-failed"
      ) {
        return window.location.hostname === "localhost"
          ? t("common.localhostNotAuthorized")
          : t("common.invalidAppCredential");
      }
    }

    return error instanceof Error ? error.message : t("common.sendOtpFailed");
  }

  async function getRecaptchaVerifier() {
    if (!firebaseAuth) {
      throw new Error(t("common.unavailable"));
    }

    const auth = firebaseAuth;

    if (!recaptchaVerifierRef.current) {
      const { RecaptchaVerifier } = await import("firebase/auth");
      recaptchaVerifierRef.current = new RecaptchaVerifier(
        auth,
        recaptchaTriggerId,
        {
          size: "invisible",
        },
      );
      await recaptchaVerifierRef.current.render();
    }

    return {
      auth,
      verifier: recaptchaVerifierRef.current,
    };
  }

  async function requestOtp(phone: string) {
    const cooldownSeconds = readOtpCooldownSeconds(phone);

    if (cooldownSeconds > 0) {
      if (activePhone === phone) {
        setResendCountdown(cooldownSeconds);
      }

      throw new Error(t("otp.cooldownActive", { seconds: cooldownSeconds }));
    }

    if (otpRequestInFlightRef.current) {
      throw new Error(t("common.requestInProgress"));
    }

    otpRequestInFlightRef.current = true;
    let verifier: RecaptchaVerifier | null = null;

    try {
      const recaptcha = await getRecaptchaVerifier();
      const { auth } = recaptcha;
      verifier = recaptcha.verifier;
      const normalizedPhone = `+91${phone}`;
      const result = await signInWithPhoneNumber(auth, normalizedPhone, verifier);
      persistOtpCooldown(phone);
      setActivePhone(phone);
      setConfirmationResult(result);
      setIsOtpOpen(true);
      setResendCountdown(OTP_RESEND_SECONDS);
      toast.success(t("common.otpSent"));
    } catch (error) {
      verifier?.clear();
      recaptchaVerifierRef.current = null;
      throw error;
    } finally {
      otpRequestInFlightRef.current = false;
    }
  }

  async function sendOtp(values: PhoneAuthFormValues) {
    try {
      await requestOtp(values.phone);
    } catch (error) {
      toast.error(getOtpRequestErrorMessage(error));
    }
  }

  async function verifyOtp(otp: string) {
    if (!confirmationResult || !firebaseAuth) {
      toast.error(t("otp.sessionExpired"));
      return;
    }

    try {
      const credential = await confirmationResult.confirm(otp);
      const idToken = await credential.user.getIdToken();

      const response = await fetch("/api/auth/phone/complete", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          idToken,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { message?: string; data?: { nextPath?: string } }
        | null;

      if (!response.ok || !data?.data?.nextPath) {
        throw new Error(data?.message || t("otp.completeFailed"));
      }

      const permissionStatus = readNotificationPermissionStatus();

      if (canRequestNotificationPermission(permissionStatus)) {
        await requestNotificationPermission();
      }

      await signOut(firebaseAuth);
      router.push(data.data.nextPath);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("otp.completeFailed"),
      );
      if (firebaseAuth.currentUser) {
        await signOut(firebaseAuth);
      }
    }
  }

  async function resendOtp() {
    if (!activePhone) {
      toast.error(t("otp.sessionExpired"));
      return;
    }

    try {
      await requestOtp(activePhone);
    } catch (error) {
      toast.error(getOtpRequestErrorMessage(error));
    }
  }

  function handleOtpOpenChange(open: boolean) {
    setIsOtpOpen(open);

    if (!open) {
      setActivePhone("");
      setConfirmationResult(null);
      setResendCountdown(0);
    }
  }

  return (
    <MobileContainer>
      <>
        <div className="mb-7 text-center">
          <Badge className="mb-6">{t(`${intent}.badge`)}</Badge>
          <h1>{t(`${intent}.title`)}</h1>
          <p className="mt-3 text-muted-foreground">{t(`${intent}.intro`)}</p>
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
              {t(`${intent}.helper`)}
            </p>
          </div>

          <Button
            id={recaptchaTriggerId}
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
            <h2 className="text-base">{t(`${intent}.cardTitle`)}</h2>
            <p className="mt-2 text-xs font-medium text-muted-foreground">
              {t(`${intent}.cardText`)}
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

        <p className="mt-8 text-center text-xs font-medium text-muted-foreground">
          {t(`${intent}.alternatePrompt`)}{" "}
          <Link
            href={intent === "login" ? "/auth/phone" : "/auth/phone?intent=login"}
            className="font-black text-primary"
          >
            {t(`${intent}.alternateAction`)}
          </Link>
        </p>

        <p className="mt-3 text-center text-[11px] font-medium text-muted-foreground">
          {t("common.termsPrefix")}{" "}
          <Link
            href={localizePathname("/terms-and-conditions", locale)}
            className="font-black text-primary"
          >
            {t("common.termsLink")}
          </Link>{" "}
          {t("common.and")}{" "}
          <Link
            href={localizePathname("/privacy-policy", locale)}
            className="font-black text-primary"
          >
            {t("common.privacyLink")}
          </Link>
          .
        </p>

        <OtpVerifyDialog
          open={isOtpOpen}
          phone={activePhone}
          resendCountdown={resendCountdown}
          onResend={resendOtp}
          onVerified={verifyOtp}
          onOpenChange={handleOtpOpenChange}
        />
      </>
    </MobileContainer>
  );
}
