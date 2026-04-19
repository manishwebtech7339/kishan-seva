"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type {
  FieldError,
  FieldErrors,
  FieldValues,
  Resolver,
} from "react-hook-form";
import { useForm } from "react-hook-form";
import type { z } from "zod/v3";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Camera01Icon,
  CornIcon,
  DashboardBrowsingIcon,
  DropletIcon,
  Home01Icon,
  Location01Icon,
  MarketAnalysisIcon,
  Plant01Icon,
  RiceBowl01Icon,
  Store04Icon,
  ToolsIcon,
  TractorIcon,
  UserCircleIcon,
  UserIcon,
  WheatIcon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  createFarmerProfileSchema,
  createShopProfileSchema,
  farmerCropValues,
  shopCategoryValues,
  type FarmerProfileFormValues,
  type ShopProfileFormValues,
} from "@/lib/formSchemas";

function zodResolver<TFieldValues extends FieldValues>(
  schema: z.ZodType<TFieldValues>,
): Resolver<TFieldValues> {
  return async (values) => {
    const parsed = schema.safeParse(values);

    if (parsed.success) {
      return {
        values: parsed.data,
        errors: {},
      };
    }

    const errors: Record<string, FieldError> = {};

    for (const issue of parsed.error.issues) {
      const fieldName = issue.path[0];

      if (typeof fieldName !== "string" || errors[fieldName]) {
        continue;
      }

      errors[fieldName] = {
        type: issue.code,
        message: issue.message,
      };
    }

    return {
      values: {},
      errors: errors as FieldErrors<TFieldValues>,
    };
  };
}

function FieldErrorText({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p className="px-1 text-xs font-semibold text-destructive">{message}</p>
  );
}

function LogoMark({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-primary">
      <span className="grid size-5 place-content-center rounded-md bg-primary/10">
        <HugeiconsIcon
          aria-hidden="true"
          icon={TractorIcon}
          size={13}
          strokeWidth={2.5}
        />
      </span>
      <span className="text-sm font-black">{label}</span>
    </div>
  );
}

function FormShell({
  children,
  badge,
  brandName,
  closeLabel,
  titleBefore,
  titleAccent,
  titleAfter,
  intro,
}: {
  children: React.ReactNode;
  badge: string;
  brandName: string;
  closeLabel: string;
  titleBefore: string;
  titleAccent: string;
  titleAfter?: string;
  intro: string;
}) {
  return (
    <div className="flex min-h-svh w-full flex-col bg-background">
      <div className="px-1 pb-5">
        <div className="mb-6 flex items-center justify-between">
          <LogoMark label={brandName} />
          <Link
            href="/auth/start"
            className="grid size-8 place-content-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={closeLabel}
          >
            <span aria-hidden="true" className="text-lg leading-none">
              x
            </span>
          </Link>
        </div>

        <Badge variant="outline" className="mb-4 rounded-md uppercase">
          {badge}
        </Badge>
        <h1 className="text-[2rem] leading-[0.98]">
          {titleBefore}{" "}
          <span className="italic text-primary">{titleAccent}</span>
          {titleAfter ? ` ${titleAfter}` : null}
        </h1>
        <p className="mt-3 max-w-64 text-sm font-semibold text-muted-foreground">
          {intro}
        </p>
      </div>

      {children}
    </div>
  );
}

const fieldWrapClass =
  "flex min-h-14 items-center gap-3 rounded-md bg-input/60 px-4 transition-[color,box-shadow,background-color] focus-within:ring-3 focus-within:ring-ring/25";

export function FarmerProfileSetupForm() {
  const t = useTranslations("AuthProfile");
  const v = useTranslations("AuthProfile.validation");
  const schema = useMemo(() => createFarmerProfileSchema(v), [v]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FarmerProfileFormValues>({
    defaultValues: {
      fullName: "",
      location: "",
      primaryCrop: "wheat",
    },
    mode: "onBlur",
    resolver: zodResolver(schema),
  });

  function onSubmit() {}

  const cropOptions = [
    {
      value: farmerCropValues[0],
      label: t("farmer.crops.wheat"),
      icon: WheatIcon,
    },
    {
      value: farmerCropValues[1],
      label: t("farmer.crops.rice"),
      icon: RiceBowl01Icon,
    },
    {
      value: farmerCropValues[2],
      label: t("farmer.crops.corn"),
      icon: CornIcon,
    },
    {
      value: farmerCropValues[3],
      label: t("farmer.crops.other"),
      icon: Plant01Icon,
    },
  ];

  return (
    <FormShell
      badge={t("farmer.badge")}
      brandName={t("common.brandName")}
      closeLabel={t("common.close")}
      titleBefore={t("farmer.titleBefore")}
      titleAccent={t("farmer.titleAccent")}
      intro={t("farmer.intro")}
    >
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex grow flex-col gap-5"
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="fullName"
              className="block px-1 text-[11px] font-black uppercase tracking-wide text-muted-foreground"
            >
              {t("farmer.fields.fullName")}
            </label>
            <div
              className={cn(
                fieldWrapClass,
                errors.fullName && "ring-3 ring-destructive/20",
              )}
            >
              <HugeiconsIcon
                aria-hidden="true"
                icon={UserIcon}
                size={17}
                strokeWidth={2.4}
                className="shrink-0 text-primary"
              />
              <Input
                id="fullName"
                autoComplete="name"
                placeholder={t("farmer.placeholders.fullName")}
                aria-invalid={Boolean(errors.fullName)}
                className="h-12 rounded-none border-0 bg-transparent px-0 font-semibold focus-visible:ring-0"
                {...register("fullName")}
              />
            </div>
            <FieldErrorText message={errors.fullName?.message} />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="location"
              className="block px-1 text-[11px] font-black uppercase tracking-wide text-muted-foreground"
            >
              {t("farmer.fields.location")}
            </label>
            <div
              className={cn(
                fieldWrapClass,
                errors.location && "ring-3 ring-destructive/20",
              )}
            >
              <HugeiconsIcon
                aria-hidden="true"
                icon={Location01Icon}
                size={17}
                strokeWidth={2.4}
                className="shrink-0 text-primary"
              />
              <Input
                id="location"
                autoComplete="address-level2"
                placeholder={t("farmer.placeholders.location")}
                aria-invalid={Boolean(errors.location)}
                className="h-12 rounded-none border-0 bg-transparent px-0 font-semibold focus-visible:ring-0"
                {...register("location")}
              />
            </div>
            <FieldErrorText message={errors.location?.message} />
          </div>

          <fieldset className="space-y-3">
            <legend className="px-1 text-[11px] font-black uppercase tracking-wide text-muted-foreground">
              {t("farmer.fields.primaryCrop")}
            </legend>
            <div className="grid grid-cols-2 gap-3">
              {cropOptions.map((option) => (
                <label
                  key={option.value}
                  className="group flex min-h-14 cursor-pointer items-center gap-3 rounded-md bg-muted/60 px-4 font-black transition-colors has-[:checked]:bg-primary/10 has-[:checked]:text-primary"
                >
                  <input
                    type="radio"
                    value={option.value}
                    className="peer sr-only"
                    {...register("primaryCrop")}
                  />
                  <span className="grid size-9 shrink-0 place-content-center rounded-md bg-background text-primary shadow-sm transition-colors group-has-[:checked]:bg-primary group-has-[:checked]:text-primary-foreground">
                    <HugeiconsIcon
                      aria-hidden="true"
                      icon={option.icon}
                      size={17}
                      strokeWidth={2.35}
                    />
                  </span>
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
            <FieldErrorText message={errors.primaryCrop?.message} />
          </fieldset>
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
          <p className="absolute bottom-4 left-4 max-w-32 text-base font-black leading-tight text-white">
            {t("farmer.harvestText")}
          </p>
        </div>

        <div className="mt-auto space-y-4 pb-4">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-14 w-full rounded-md font-black"
          >
            {isSubmitting ? t("common.saving") : t("farmer.submit")}
            <HugeiconsIcon
              aria-hidden="true"
              icon={ArrowRight01Icon}
              size={19}
              strokeWidth={2.25}
              className="ml-2"
            />
          </Button>

          <p className="text-center text-[11px] font-semibold text-muted-foreground">
            {t("common.termsBefore")}{" "}
            <Link href="/auth/start" className="font-black text-primary">
              {t("common.termsLink")}
            </Link>
          </p>

          <nav
            aria-label={t("farmer.navLabel")}
            className="grid grid-cols-3 rounded-md border bg-background text-[10px] font-black uppercase text-muted-foreground"
          >
            <Link
              href="/"
              className="flex h-14 flex-col items-center justify-center gap-1"
            >
              <HugeiconsIcon
                aria-hidden="true"
                icon={DashboardBrowsingIcon}
                size={17}
                strokeWidth={2.2}
              />
              {t("farmer.nav.growing")}
            </Link>
            <Link
              href="/"
              className="flex h-14 flex-col items-center justify-center gap-1"
            >
              <HugeiconsIcon
                aria-hidden="true"
                icon={MarketAnalysisIcon}
                size={17}
                strokeWidth={2.2}
              />
              {t("farmer.nav.market")}
            </Link>
            <Link
              href="/"
              className="flex h-14 flex-col items-center justify-center gap-1 bg-primary/10 text-primary"
            >
              <HugeiconsIcon
                aria-hidden="true"
                icon={UserCircleIcon}
                size={17}
                strokeWidth={2.2}
              />
              {t("farmer.nav.account")}
            </Link>
          </nav>
        </div>
      </form>
    </FormShell>
  );
}

export function ShopProfileSetupForm() {
  const t = useTranslations("AuthProfile");
  const v = useTranslations("AuthProfile.validation");
  const schema = useMemo(() => createShopProfileSchema(v), [v]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ShopProfileFormValues>({
    defaultValues: {
      shopName: "",
      ownerName: "",
      shopAddress: "",
      categories: [],
    },
    mode: "onBlur",
    resolver: zodResolver(schema),
  });

  function onSubmit() {}

  const categoryOptions = [
    {
      value: shopCategoryValues[0],
      label: t("shop.categories.seeds"),
      icon: Plant01Icon,
    },
    {
      value: shopCategoryValues[1],
      label: t("shop.categories.fertilizer"),
      icon: DropletIcon,
    },
    {
      value: shopCategoryValues[2],
      label: t("shop.categories.tools"),
      icon: ToolsIcon,
    },
    {
      value: shopCategoryValues[3],
      label: t("shop.categories.irrigation"),
      icon: Home01Icon,
    },
  ];

  return (
    <FormShell
      badge={t("shop.badge")}
      brandName={t("common.brandName")}
      closeLabel={t("common.close")}
      titleBefore={t("shop.titleBefore")}
      titleAccent={t("shop.titleAccent")}
      titleAfter={t("shop.titleAfter")}
      intro={t("shop.intro")}
    >
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex grow flex-col gap-5"
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="shopName"
              className="block px-1 text-[11px] font-black uppercase tracking-wide text-muted-foreground"
            >
              {t("shop.fields.shopName")}
            </label>
            <div
              className={cn(
                fieldWrapClass,
                errors.shopName && "ring-3 ring-destructive/20",
              )}
            >
              <HugeiconsIcon
                aria-hidden="true"
                icon={Store04Icon}
                size={17}
                strokeWidth={2.4}
                className="shrink-0 text-muted-foreground"
              />
              <Input
                id="shopName"
                autoComplete="organization"
                placeholder={t("shop.placeholders.shopName")}
                aria-invalid={Boolean(errors.shopName)}
                className="h-12 rounded-none border-0 bg-transparent px-0 font-semibold focus-visible:ring-0"
                {...register("shopName")}
              />
            </div>
            <FieldErrorText message={errors.shopName?.message} />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="ownerName"
              className="block px-1 text-[11px] font-black uppercase tracking-wide text-muted-foreground"
            >
              {t("shop.fields.ownerName")}
            </label>
            <div
              className={cn(
                fieldWrapClass,
                errors.ownerName && "ring-3 ring-destructive/20",
              )}
            >
              <HugeiconsIcon
                aria-hidden="true"
                icon={UserIcon}
                size={17}
                strokeWidth={2.4}
                className="shrink-0 text-muted-foreground"
              />
              <Input
                id="ownerName"
                autoComplete="name"
                placeholder={t("shop.placeholders.ownerName")}
                aria-invalid={Boolean(errors.ownerName)}
                className="h-12 rounded-none border-0 bg-transparent px-0 font-semibold focus-visible:ring-0"
                {...register("ownerName")}
              />
            </div>
            <FieldErrorText message={errors.ownerName?.message} />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="shopAddress"
              className="block px-1 text-[11px] font-black uppercase tracking-wide text-muted-foreground"
            >
              {t("shop.fields.shopAddress")}
            </label>
            <div
              className={cn(
                "flex min-h-20 items-start gap-3 rounded-md bg-input/60 px-4 py-3 transition-[color,box-shadow,background-color] focus-within:ring-3 focus-within:ring-ring/25",
                errors.shopAddress && "ring-3 ring-destructive/20",
              )}
            >
              <HugeiconsIcon
                aria-hidden="true"
                icon={Location01Icon}
                size={17}
                strokeWidth={2.4}
                className="mt-2 shrink-0 text-muted-foreground"
              />
              <Textarea
                id="shopAddress"
                autoComplete="street-address"
                placeholder={t("shop.placeholders.shopAddress")}
                aria-invalid={Boolean(errors.shopAddress)}
                className="min-h-16 rounded-none border-0 bg-transparent px-0 py-2 font-semibold focus-visible:ring-0"
                {...register("shopAddress")}
              />
            </div>
            <FieldErrorText message={errors.shopAddress?.message} />
          </div>

          <fieldset className="space-y-3">
            <legend className="px-1 text-[11px] font-black uppercase tracking-wide text-muted-foreground">
              {t("shop.fields.category")}
            </legend>
            <div className="grid grid-cols-2 gap-3">
              {categoryOptions.map((option) => (
                <label
                  key={option.value}
                  className="group flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-muted/60 px-3 text-sm font-black transition-colors has-[:checked]:bg-secondary has-[:checked]:text-secondary-foreground"
                >
                  <input
                    type="checkbox"
                    value={option.value}
                    className="peer sr-only"
                    {...register("categories")}
                  />
                  <span className="grid size-7 shrink-0 place-content-center rounded-md bg-background text-muted-foreground shadow-sm transition-colors group-has-[:checked]:text-primary">
                    <HugeiconsIcon
                      aria-hidden="true"
                      icon={option.icon}
                      size={14}
                      strokeWidth={2.4}
                    />
                  </span>
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
            <FieldErrorText message={errors.categories?.message} />
          </fieldset>

          <div className="space-y-2">
            <label
              htmlFor="brandingImage"
              className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-input bg-muted/30 px-5 text-center transition-colors hover:bg-muted"
            >
              <span className="mb-3 grid size-14 place-content-center rounded-md bg-input/70 text-muted-foreground">
                <HugeiconsIcon
                  aria-hidden="true"
                  icon={Camera01Icon}
                  size={22}
                  strokeWidth={2.3}
                />
              </span>
              <span className="text-sm font-black">{t("shop.upload.title")}</span>
              <span className="text-[11px] font-semibold text-muted-foreground">
                {t("shop.upload.helper")}
              </span>
              <Input
                id="brandingImage"
                type="file"
                accept="image/*"
                className="sr-only"
                {...register("brandingImage")}
              />
            </label>
          </div>
        </div>

        <div className="mt-auto space-y-4 pb-4">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-14 w-full rounded-md font-black"
          >
            {isSubmitting ? t("common.saving") : t("shop.submit")}
          </Button>

          <p className="text-center text-[11px] font-semibold text-muted-foreground">
            {t("common.termsBefore")}{" "}
            <Link href="/auth/start" className="font-black text-primary">
              {t("common.termsLink")}
            </Link>
          </p>
        </div>
      </form>
    </FormShell>
  );
}
