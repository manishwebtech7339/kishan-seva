"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Cancel01Icon,
  CornIcon,
  Location01Icon,
  Plant01Icon,
  Store04Icon,
  ToolsIcon,
  UserIcon,
  WaterPumpIcon,
} from "@hugeicons/core-free-icons";

import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  createShopProfileSchema,
  shopCategoryValues,
  type ShopProfileFormValues,
} from "@/lib/formSchemas";
import { cn } from "@/lib/utils";

type ShopCategory = (typeof shopCategoryValues)[number];

function ShopProfileSetupForm() {
  const t = useTranslations("AuthProfile");
  const v = useTranslations("AuthProfile.validation");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const schema = useMemo(() => createShopProfileSchema(v), [v]);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ShopProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      shopName: "",
      ownerName: "",
      shopAddress: "",
      categories: ["seeds"],
      brandingImage: undefined,
    },
    mode: "onBlur",
  });

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  async function onSubmit(values: ShopProfileFormValues) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    console.log(values);
  }

  const categoryOptions = [
    {
      value: shopCategoryValues[0],
      label: t("shop.categories.seeds"),
      icon: Plant01Icon,
    },
    {
      value: shopCategoryValues[1],
      label: t("shop.categories.fertilizer"),
      icon: CornIcon,
    },
    {
      value: shopCategoryValues[2],
      label: t("shop.categories.tools"),
      icon: ToolsIcon,
    },
    {
      value: shopCategoryValues[3],
      label: t("shop.categories.irrigation"),
      icon: WaterPumpIcon,
    },
  ];

  return (
    <MobileContainer>
      <div>
        <div className="px-1 pb-5">
          <Badge className="mb-4 uppercase">{t("shop.badge")}</Badge>

          <h1>
            {t("shop.titleBefore")}{" "}
            <span className="italic text-primary">{t("shop.titleAccent")}</span>{" "}
            {t("shop.titleAfter")}
          </h1>

          <p className="mt-2 text-muted-foreground">
            {t("shop.intro")}
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex grow flex-col gap-5"
        >
          <div className="space-y-5">
            <Controller
              name="shopName"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{t("shop.fields.shopName")}</FieldLabel>
                  <FieldContent>
                    <InputGroup>
                      <InputGroupAddon>
                        <HugeiconsIcon
                          icon={Store04Icon}
                          className="text-primary"
                        />
                      </InputGroupAddon>

                      <InputGroupInput
                        {...field}
                        placeholder={t("shop.placeholders.shopName")}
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
              name="ownerName"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{t("shop.fields.ownerName")}</FieldLabel>
                  <FieldContent>
                    <InputGroup>
                      <InputGroupAddon>
                        <HugeiconsIcon icon={UserIcon} className="text-primary" />
                      </InputGroupAddon>

                      <InputGroupInput
                        {...field}
                        placeholder={t("shop.placeholders.ownerName")}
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
              name="shopAddress"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{t("shop.fields.shopAddress")}</FieldLabel>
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
                        placeholder={t("shop.placeholders.shopAddress")} 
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
              name="categories"
              control={control}
              render={({ field, fieldState }) => {
                const selectedValues = field.value || [];

                const toggleValue = (val: ShopCategory) => {
                  if (selectedValues.includes(val)) {
                    field.onChange(
                      selectedValues.filter((value) => value !== val),
                    );
                  } else {
                    field.onChange([...selectedValues, val]);
                  }
                };

                return (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{t("shop.fields.products")}</FieldLabel>

                    <FieldContent>
                      <div className="grid grid-cols-2 gap-3">
                        {categoryOptions.map((option) => {
                          const isSelected = selectedValues.includes(
                            option.value,
                          );

                          return (
                            <label
                              key={option.value}
                              className={cn(
                                "group flex min-h-14 cursor-pointer items-center gap-3 rounded-md px-4 font-black transition-colors",
                                isSelected
                                  ? "bg-secondary text-secondary-foreground"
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
                                  isSelected &&
                                    "bg-primary text-primary-foreground",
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

            <Controller
  name="brandingImage"
  control={control}
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel className="text-sm">
        {t("shop.upload.title")}
      </FieldLabel>

      <FieldContent>
        <div className="rounded-md border border-dashed border-border bg-muted/40 p-2.5">
          <div className="flex items-center gap-2">
            <span className="grid size-9 shrink-0 place-content-center rounded-md bg-background text-primary shadow-sm">
              <HugeiconsIcon icon={Store04Icon} size={18} />
            </span>

            <div className="min-w-0 flex-1">
              <Input
                ref={(node) => {
                  fileInputRef.current = node;
                  field.ref(node);
                }}
                type="file"
                accept="image/*"
                name={field.name}
                onBlur={field.onBlur}
                onChange={(event) => {
                  const file = event.target.files?.[0];

                  if (previewUrl) {
                    URL.revokeObjectURL(previewUrl);
                  }

                  field.onChange(file);
                  setPreviewUrl(
                    file ? URL.createObjectURL(file) : null,
                  );
                }}
                className="h-8 rounded-md bg-background px-2 py-1 text-xs font-medium"
                aria-label={t("shop.upload.title")}
              />

              <small className="ps-3 text-muted-foreground">
                {t("shop.upload.helper")}
              </small>
            </div>
          </div>

          {previewUrl && (
            <div className="mt-3 space-y-2">
              <div className="relative overflow-hidden rounded-md bg-background">
                <Image
                  src={previewUrl}
                  alt={t("shop.upload.title")}
                  width={300}
                  height={300}
                  unoptimized
                  className="aspect-square w-full object-cover"
                />
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full text-xs font-semibold h-8"
                onClick={() => {
                  if (previewUrl) {
                    URL.revokeObjectURL(previewUrl);
                  }

                  field.onChange(undefined);
                  setPreviewUrl(null);

                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
              >
                <HugeiconsIcon icon={Cancel01Icon} size={14} />
                {t("common.close")}
              </Button>
            </div>
          )}
        </div>

        {fieldState.invalid && (
          <FieldError errors={[fieldState.error]} />
        )}
      </FieldContent>
    </Field>
  )}
/>
          </div>

          <div className="mt-auto space-y-4 pb-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-14 w-full font-black"
            >
              {isSubmitting ? t("common.saving") : t("shop.submit")}
              <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2" />
            </Button>
 
          </div>
        </form>
      </div>
    </MobileContainer>
  );
}

export default ShopProfileSetupForm;
