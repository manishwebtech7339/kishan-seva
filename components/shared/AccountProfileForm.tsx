"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Location01Icon,
  Mail01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { toast } from "sonner";

import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Textarea } from "@/components/ui/textarea";
import {
  createAccountProfileSchema,
  type AccountProfileFormValues,
} from "@/lib/formSchemas";

type AccountProfileResponse = {
  message: string;
  data: {
    profile: {
      fullName: string;
      email: string;
      address: string;
      phone: string;
      profileCompleted: boolean;
    };
  };
};

export default function AccountProfileForm({ phone }: { phone: string }) {
  const t = useTranslations("AuthProfile");
  const v = useTranslations("AuthProfile.validation");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const isOnboarding = searchParams.get("onboarding") === "true";

  const schema = useMemo(() => createAccountProfileSchema(v), [v]);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<AccountProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      email: "",
      address: "",
    },
    mode: "onBlur",
  });

  useEffect(() => {
    let isActive = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/users/profile", {
          method: "GET",
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/auth/start");
          return;
        }

        if (!response.ok) {
          throw new Error(t("common.loadFailed"));
        }

        const data = (await response.json()) as AccountProfileResponse;

        if (!isActive) {
          return;
        }

        reset({
          fullName: data.data.profile.fullName || "",
          email: data.data.profile.email || "",
          address: data.data.profile.address || "",
        });
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : t("common.loadFailed"),
        );
      } finally {
        if (isActive) {
          setIsLoadingProfile(false);
        }
      }
    }

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [reset, router, t]);

  async function onSubmit(values: AccountProfileFormValues) {
    try {
      const response = await fetch("/api/users/profile", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data = (await response.json().catch(() => null)) as
        | { message?: string }
        | null;

      if (!response.ok) {
        throw new Error(data?.message || t("common.saveFailed"));
      }

      router.push("/home");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("common.saveFailed"),
      );
    }
  }

  return (
    <MobileContainer>
      <div className="flex min-h-svh flex-col">
        <div className="px-1 pb-6">
          <Badge className="mb-4 uppercase">
            {isOnboarding ? t("account.badgeOnboarding") : t("account.badge")}
          </Badge>

          <h1>
            {t("account.titleBefore")}{" "}
            <span className="italic text-primary">{t("account.titleAccent")}</span>{" "}
            {t("account.titleAfter")}
          </h1>

          <p className="mt-3 text-muted-foreground">{t("account.intro")}</p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex grow flex-col gap-5"
        >
          <div className="space-y-5">
            <section className="rounded-3xl border border-border/70 bg-muted/40 p-4">
              <small className="font-black uppercase text-muted-foreground">
                {t("account.phoneLabel")}
              </small>
              <p className="mt-1 text-base font-semibold">{phone}</p>
            </section>

            <Controller
              name="fullName"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{t("account.fields.fullName")}</FieldLabel>
                  <FieldContent>
                    <InputGroup>
                      <InputGroupAddon>
                        <HugeiconsIcon icon={UserIcon} className="text-primary" />
                      </InputGroupAddon>

                      <InputGroupInput
                        {...field}
                        placeholder={t("account.placeholders.fullName")}
                      />
                    </InputGroup>

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </FieldContent>
                </Field>
              )}
            />

            <Controller
              name="email"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{t("account.fields.email")}</FieldLabel>
                  <FieldContent>
                    <InputGroup>
                      <InputGroupAddon>
                        <HugeiconsIcon icon={Mail01Icon} className="text-primary" />
                      </InputGroupAddon>

                      <InputGroupInput
                        {...field}
                        type="email"
                        inputMode="email"
                        placeholder={t("account.placeholders.email")}
                      />
                    </InputGroup>

                    <p className="text-xs text-muted-foreground">
                      {t("account.emailHelper")}
                    </p>

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </FieldContent>
                </Field>
              )}
            />

            <Controller
              name="address"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{t("account.fields.address")}</FieldLabel>
                  <FieldContent>
                    <div className="rounded-3xl border border-transparent bg-input/50 p-3">
                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
                        <HugeiconsIcon icon={Location01Icon} size={18} />
                        <span>{t("account.addressHelper")}</span>
                      </div>

                      <Textarea
                        {...field}
                        placeholder={t("account.placeholders.address")}
                        className="min-h-24 border-0 bg-background"
                      />
                    </div>

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </FieldContent>
                </Field>
              )}
            />
          </div>

          <div className="mt-auto space-y-3 pb-4">
            <Button
              type="submit"
              disabled={isSubmitting || isLoadingProfile}
              className="h-14 w-full font-black"
            >
              {isLoadingProfile
                ? t("common.loading")
                : isSubmitting
                  ? t("common.saving")
                  : isOnboarding
                    ? t("account.submitOnboarding")
                    : t("account.submit")}
              <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2" />
            </Button>

            {isOnboarding ? (
              <p className="text-center text-xs font-medium text-muted-foreground">
                {t("account.onboardingHelper")}
              </p>
            ) : (
              <Button asChild variant="ghost" className="w-full">
                <Link href="/home">{t("common.backHome")}</Link>
              </Button>
            )}
          </div>
        </form>
      </div>
    </MobileContainer>
  );
}
