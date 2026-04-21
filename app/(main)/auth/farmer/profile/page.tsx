"use client";

import Image from "next/image"; 
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useForm, Controller } from "react-hook-form";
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

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  createFarmerProfileSchema,
  farmerCropValues,
  type FarmerProfileFormValues,
} from "@/lib/formSchemas";

import MobileContainer from "@/components/shared/MobileContainer";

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
import { cn } from "@/lib/utils";




function FarmerProfileSetupForm() {
  const t = useTranslations("AuthProfile");
  const v = useTranslations("AuthProfile.validation");

  const schema = useMemo(() => createFarmerProfileSchema(v), [v]);

  const {
    control,
    handleSubmit,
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

  async function onSubmit(values: FarmerProfileFormValues) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    console.log(values);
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


          <Badge className="mb-4 uppercase">
            {t("farmer.badge")}
          </Badge>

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

            {/* FULL NAME */}


            <Controller
              name="fullName"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    {t("farmer.fields.fullName")}
                  </FieldLabel>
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


            {/* LOCATION */}


            <Controller
              name="location"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    {t("farmer.fields.location")}
                  </FieldLabel>
                  <FieldContent>
                    <InputGroup

                    >
                      <InputGroupAddon>
                        <HugeiconsIcon icon={Location01Icon} className="text-primary" />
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

                const toggleValue = (val: string) => {
                  if (selectedValues.includes(val)) {
                    field.onChange(selectedValues.filter((v: string) => v !== val));
                  } else {
                    field.onChange([...selectedValues, val]);
                  }
                };

                return (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>
                      {t("farmer.fields.primaryCrop")}
                    </FieldLabel>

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
      : "bg-muted/60"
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
      isSelected && "bg-primary text-primary-foreground"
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

          {/* BANNER */}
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

          {/* SUBMIT */}
          <div className="mt-auto space-y-4 pb-4">
            <Button type="submit" disabled={isSubmitting} className="h-14 w-full font-black">
              {isSubmitting ? t("common.saving") : t("farmer.submit")}
              <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2" />
            </Button>




          </div>
        </form>
      </div>
    </MobileContainer>


  );
}

export default FarmerProfileSetupForm;
