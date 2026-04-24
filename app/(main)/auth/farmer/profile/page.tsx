"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  CornIcon,
  Location01Icon,
  Plant01Icon,
  RiceBowl01Icon,
  UserIcon,
  WheatIcon,
} from "@hugeicons/core-free-icons";
import { toast } from "sonner";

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
  createFarmerProfileSchema,
  farmerCropValues,
  type FarmerProfileFormValues,
} from "@/lib/formSchemas";
import { cn } from "@/lib/utils";

type FarmerProfileResponse = {
  message: string;
  data: {
    profile: FarmerProfileFormValues;
  };
};

export default function FarmerProfileSetupForm() {
  const t = useTranslations("AuthProfile");
  const v = useTranslations("AuthProfile.validation");
  const router = useRouter();
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  const schema = useMemo(() => createFarmerProfileSchema(v), [v]);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<FarmerProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      location: "",
      primaryCrops: ["wheat"],
    },
    mode: "onBlur",
  });

  useEffect(() => {
    let isActive = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/users/farmers", {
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

        const data = (await response.json()) as FarmerProfileResponse;

        if (!isActive) {
          return;
        }

        reset({
          fullName: data.data.profile.fullName || "",
          location: data.data.profile.location || "",
          primaryCrops:
            data.data.profile.primaryCrops?.length > 0
              ? data.data.profile.primaryCrops
              : ["wheat"],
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

  async function onSubmit(values: FarmerProfileFormValues) {
    try {
      const response = await fetch("/api/users/farmers", {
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

  const cropOptions = [
    { value: farmerCropValues[0], label: t("farmer.crops.wheat"), icon: WheatIcon },
    { value: farmerCropValues[1], label: t("farmer.crops.rice"), icon: RiceBowl01Icon },
    { value: farmerCropValues[2], label: t("farmer.crops.corn"), icon: CornIcon },
    { value: farmerCropValues[3], label: t("farmer.crops.other"), icon: Plant01Icon },
  ];

  return (
    <MobileContainer>
      <div>
        <div className="px-1 pb-5">
          <Badge className="mb-4 uppercase">{t("farmer.badge")}</Badge>

          <h1 className="text-[2rem] leading-[0.98]">
            {t("farmer.titleBefore")}{" "}
            <span className="italic text-primary">{t("farmer.titleAccent")}</span>
          </h1>

          <p className="mt-3 max-w-64 text-sm font-semibold text-muted-foreground">
            {t("farmer.intro")}
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex grow flex-col gap-5"
        >
          <div className="space-y-5">
            <Controller
              name="fullName"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{t("farmer.fields.fullName")}</FieldLabel>
                  <FieldContent>
                    <InputGroup>
                      <InputGroupAddon>
                        <HugeiconsIcon icon={UserIcon} className="text-primary" />
                      </InputGroupAddon>

                      <InputGroupInput
                        {...field}
                        placeholder={t("farmer.placeholders.fullName")}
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
              name="location"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{t("farmer.fields.location")}</FieldLabel>
                  <FieldContent>
                    <InputGroup>
                      <InputGroupAddon>
                        <HugeiconsIcon
                          icon={Location01Icon}
                          className="text-primary"
                        />
                      </InputGroupAddon>

                      <InputGroupInput
                        {...field}
                        placeholder={t("farmer.placeholders.location")}
                        className="bg-transparent font-semibold"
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
              name="primaryCrops"
              control={control}
              render={({ field, fieldState }) => {
                const selectedValues = field.value || [];

                const toggleValue = (value: string) => {
                  if (selectedValues.includes(value)) {
                    field.onChange(selectedValues.filter((item) => item !== value));
                    return;
                  }

                  field.onChange([...selectedValues, value]);
                };

                return (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{t("farmer.fields.primaryCrop")}</FieldLabel>

                    <FieldContent>
                      <div className="grid grid-cols-2 gap-3">
                        {cropOptions.map((option) => {
                          const isSelected = selectedValues.includes(option.value);

                          return (
                            <label
                              key={option.value}
                              className={cn(
                                "group flex min-h-14 cursor-pointer items-center gap-3 rounded-md px-4 font-black transition-colors",
                                isSelected
                                  ? "bg-primary/10 text-primary"
                                  : "bg-muted/60",
                              )}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleValue(option.value)}
                                className="sr-only"
                              />

                              <span
                                className={cn(
                                  "grid size-9 place-content-center rounded-md bg-background text-primary shadow-sm",
                                  isSelected && "bg-primary text-primary-foreground",
                                )}
                              >
                                <HugeiconsIcon icon={option.icon} size={17} />
                              </span>

                              <span>{option.label}</span>
                            </label>
                          );
                        })}
                      </div>

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldContent>
                  </Field>
                );
              }}
            />
          </div>

          <div className="relative mt-2 overflow-hidden rounded-md">
            <Image
              src="/images/landing-page-banner.jpg"
              alt={t("farmer.harvestAlt")}
              width={640}
              height={320}
              className="h-32 w-full object-cover saturate-75"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/45 via-primary/10 to-secondary/80" />
            <p className="absolute bottom-4 left-4 max-w-32 text-base font-black text-white">
              {t("farmer.harvestText")}
            </p>
          </div>

          <div className="mt-auto space-y-4 pb-4">
            <Button
              type="submit"
              disabled={isSubmitting || isLoadingProfile}
              className="h-14 w-full font-black"
            >
              {isLoadingProfile
                ? t("common.loading")
                : isSubmitting
                  ? t("common.saving")
                  : t("farmer.submit")}
              <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2" />
            </Button>
          </div>
        </form>
      </div>
    </MobileContainer>
  );
}
