"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { InputOTP } from "@/components/ui/input-otp";
import {
  createOtpVerificationSchema,
  type OtpVerificationFormValues,
} from "@/lib/formSchemas";

type OtpVerifyDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  phone: string;
  resendCountdown: number;
  onResend: () => Promise<void>;
  onVerified: (otp: string) => Promise<void>;
};

type WebOtpCredential = Credential & {
  code?: string;
};

type WebOtpCredentialRequestOptions = CredentialRequestOptions & {
  otp?: {
    transport: string[];
  };
};

function maskPhone(phone: string) {
  if (phone.length < 4) return phone;

  return `${phone.slice(0, 2)}****${phone.slice(-4)}`;
}

function canRequestWebOtp() {
  return (
    typeof window !== "undefined" &&
    "OTPCredential" in window &&
    typeof navigator.credentials?.get === "function"
  );
}

export default function OtpVerifyDialog({
  open,
  onOpenChange,
  phone,
  resendCountdown,
  onResend,
  onVerified,
}: OtpVerifyDialogProps) {
  const t = useTranslations("AuthPhone");
  const v = useTranslations("AuthPhone.validation");
  const [isResending, setIsResending] = useState(false);

  const schema = useMemo(() => createOtpVerificationSchema(v), [v]);
  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OtpVerificationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      otp: "",
    },
    mode: "onSubmit",
  });

  const otp = watch("otp");
  const otpRef = useRef(otp);
  const autoSubmittedOtpRef = useRef<string | null>(null);

  const applyOtpValue = useCallback((value: string) => {
    const code = value.replace(/\D/g, "").slice(0, 6);

    setValue("otp", code, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: code.length === 6,
    });
  }, [setValue]);

  useEffect(() => {
    otpRef.current = otp;
  }, [otp]);

  useEffect(() => {
    if (open) {
      autoSubmittedOtpRef.current = null;
      reset({ otp: "" });
    }
  }, [open, reset]);

  useEffect(() => {
    if (!open || !canRequestWebOtp()) {
      return;
    }

    const abortController = new AbortController();
    let isActive = true;

    navigator.credentials
      .get({
        otp: { transport: ["sms"] },
        signal: abortController.signal,
      } as WebOtpCredentialRequestOptions)
      .then((credential) => {
        const code = (credential as WebOtpCredential | null)?.code
          ?.replace(/\D/g, "")
          .slice(0, 6);

        if (
          !isActive ||
          !code ||
          code.length !== 6 ||
          otpRef.current.length === 6
        ) {
          return;
        }

        applyOtpValue(code);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      });

    return () => {
      isActive = false;
      abortController.abort();
    };
  }, [applyOtpValue, open]);

  async function handleResend() {
    if (resendCountdown > 0 || isResending) return;

    try {
      setIsResending(true);
      await onResend();
      autoSubmittedOtpRef.current = null;
      reset({ otp: "" });
    } finally {
      setIsResending(false);
    }
  }

  const submit = useCallback(async (values: OtpVerificationFormValues) => {
    await onVerified(values.otp);
  }, [onVerified]);

  useEffect(() => {
    if (otp.length < 6) {
      autoSubmittedOtpRef.current = null;
      return;
    }

    if (!open || isSubmitting || autoSubmittedOtpRef.current === otp) {
      return;
    }

    autoSubmittedOtpRef.current = otp;
    void handleSubmit(submit)();
  }, [handleSubmit, isSubmitting, open, otp, submit]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="gap-5 rounded-md p-5 sm:max-w-sm"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-lg font-black">
            {t("otp.title")}
          </DialogTitle>
          <DialogDescription>
            {t("otp.description", { phone: `+91 ${maskPhone(phone)}` })}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(submit)}>
          <Field data-invalid={!!errors.otp}>
            <FieldLabel>{t("otp.fieldLabel")}</FieldLabel>
            <FieldContent>
              <input
                aria-label={t("otp.fieldLabel")}
                autoComplete="one-time-code"
                className="sr-only"
                inputMode="numeric"
                maxLength={6}
                pattern="[0-9]*"
                type="text"
                value={otp}
                onChange={(event) => applyOtpValue(event.target.value)}
              />
              <InputOTP
                id="otp"
                name="otp"
                required
                autoFocus
                autoComplete="one-time-code"
                value={otp}
                onValueChange={applyOtpValue}
                aria-label={t("otp.fieldLabel")}
              />
              <FieldDescription>{t("otp.helper")}</FieldDescription>
              {errors.otp && <FieldError errors={[errors.otp]} />}
            </FieldContent>
          </Field>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("otp.editNumber")}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? t("otp.verifying") : t("otp.verify")}
            </Button>
          </DialogFooter>
        </form>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
          <span className="text-muted-foreground">
            {resendCountdown > 0
              ? t("otp.resendIn", { seconds: resendCountdown })
              : t("otp.noCode")}
          </span>
          <Button
            type="button"
            variant="ghost"
            onClick={handleResend}
            disabled={resendCountdown > 0 || isResending}
          >
            {isResending ? t("otp.resending") : t("otp.resend")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
