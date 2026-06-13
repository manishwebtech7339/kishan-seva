"use client";

import { useEffect, useMemo, useState } from "react";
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

function maskPhone(phone: string) {
  if (phone.length < 4) return phone;

  return `${phone.slice(0, 2)}****${phone.slice(-4)}`;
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

  useEffect(() => {
    if (open) {
      reset({ otp: "" });
    }
  }, [open, reset]);

  async function handleResend() {
    if (resendCountdown > 0 || isResending) return;

    try {
      setIsResending(true);
      await onResend();
      reset({ otp: "" });
    } finally {
      setIsResending(false);
    }
  }

  async function submit(values: OtpVerificationFormValues) {
    await onVerified(values.otp);
  }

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
              <InputOTP
                id="otp"
                name="otp"
                required
                autoComplete="one-time-code"
                autoSubmit={true}
                value={otp}
                onValueChange={(value) =>
                  setValue("otp", value, { shouldValidate: value.length === 6 })
                }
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
