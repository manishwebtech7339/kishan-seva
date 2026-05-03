"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  CornIcon,
  Plant01Icon,
  Store04Icon,
  ToolsIcon,
  WaterPumpIcon,
} from "@hugeicons/core-free-icons";
import { toast } from "sonner";

import AddressField from "@/components/shared/AddressField";
import MobileHeaderAvatar from "@/components/shared/MobileHeaderAvatar";
import MobileBottomNavbar from "@/components/shared/MobileBottomNavbar";
import MobileContainer from "@/components/shared/MobileContainer";
import MobileTopHeader from "@/components/shared/MobileTopHeader";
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
import { createShopSchema, type ShopFormValues } from "@/lib/formSchemas";
import {
  defaultShopCategory,
  shopCategoryValues,
  type ShopApiResponse,
  type ShopCategory,
} from "@/lib/types";
import { uploadImageFile } from "@/lib/uploadImageFiles";
import { cn } from "@/lib/utils";

export default function ShopForm({ shopId }: { shopId?: string }) {
  const t = useTranslations("AuthProfile");
  const v = useTranslations("AuthProfile.validation");
  const router = useRouter();
  const searchParams = useSearchParams();
  const isOnboarding = searchParams.get("onboarding") === "true";
  const isEditing = Boolean(shopId);
  const pageTitle = isEditing
    ? `${t("shop.editTitle")} ${t("shop.editAccent")}`
    : `${t("shop.titleBefore")} ${t("shop.titleAccent")} ${t("shop.titleAfter")}`
        .replace(/\s+/g, " ")
        .trim();
  const [isLoadingShop, setIsLoadingShop] = useState(isEditing);
  const [savedImageUrl, setSavedImageUrl] = useState("");
  const [objectPreviewUrl, setObjectPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const schema = useMemo(() => createShopSchema(v), [v]);
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm<ShopFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      shopName: "",
      shopAddress: "",
      shopAddressLatitude: null,
      shopAddressLongitude: null,
      shopAddressPlaceId: null,
      categories: [defaultShopCategory],
      brandingImage: undefined,
    },
    mode: "onBlur",
  });

  const shopAddressLatitude = watch("shopAddressLatitude");
  const shopAddressLongitude = watch("shopAddressLongitude");
  const shopAddressPlaceId = watch("shopAddressPlaceId");

  useEffect(() => {
    return () => {
      if (objectPreviewUrl) {
        URL.revokeObjectURL(objectPreviewUrl);
      }
    };
  }, [objectPreviewUrl]);

  useEffect(() => {
    if (!shopId) {
      return;
    }

    let isActive = true;

    async function loadShop() {
      try {
        const response = await fetch(`/api/users/shops/${shopId}`, {
          method: "GET",
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/");
          return;
        }

        if (!response.ok) {
          throw new Error(t("common.loadFailed"));
        }

        const data = (await response.json().catch(() => null)) as
          | ShopApiResponse
          | null;

        if (!data?.success) {
          throw new Error(t("common.loadFailed"));
        }

        if (!isActive) {
          return;
        }

        reset({
          shopName: data.data.shop.shopName || "",
          shopAddress: data.data.shop.shopAddress || "",
          shopAddressLatitude: data.data.shop.shopAddressLatitude ?? null,
          shopAddressLongitude: data.data.shop.shopAddressLongitude ?? null,
          shopAddressPlaceId: data.data.shop.shopAddressPlaceId ?? null,
          categories:
            data.data.shop.categories?.length > 0
              ? data.data.shop.categories
              : [defaultShopCategory],
          brandingImage: undefined,
        });
        setSavedImageUrl(data.data.shop.brandingImageUrl || "");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : t("common.loadFailed"),
        );
      } finally {
        if (isActive) {
          setIsLoadingShop(false);
        }
      }
    }

    loadShop();

    return () => {
      isActive = false;
    };
  }, [reset, router, shopId, t]);

  function setFilePreview(file?: File) {
    if (objectPreviewUrl) {
      URL.revokeObjectURL(objectPreviewUrl);
    }

    if (!file) {
      setObjectPreviewUrl(null);
      return;
    }

    setObjectPreviewUrl(URL.createObjectURL(file));
  }

  async function uploadBrandingImage(file: File) {
    return uploadImageFile(file, {
      folder: "/kishan-seva/shops",
      uploadFailedMessage: t("shop.upload.failed"),
    });
  }

  async function onSubmit(values: ShopFormValues) {
    try {
      const brandingImageUrl = values.brandingImage
        ? await uploadBrandingImage(values.brandingImage)
        : savedImageUrl;

      const response = await fetch(
        shopId ? `/api/users/shops/${shopId}` : "/api/users/shops",
        {
          method: shopId ? "PUT" : "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({
            shopName: values.shopName,
            shopAddress: values.shopAddress,
            shopAddressLatitude: values.shopAddressLatitude ?? null,
            shopAddressLongitude: values.shopAddressLongitude ?? null,
            shopAddressPlaceId: values.shopAddressPlaceId ?? null,
            categories: values.categories,
            brandingImageUrl,
          }),
        },
      );

      const data = (await response.json().catch(() => null)) as
        | { message?: string }
        | null;

      if (!response.ok) {
        throw new Error(data?.message || t("common.saveFailed"));
      }

      if (isOnboarding) {
        router.push("/home");
      } else {
        router.push("/my-shops");
      }

      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("common.saveFailed"),
      );
    }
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

  const previewUrl = objectPreviewUrl || savedImageUrl;

  return (
    <MobileContainer
      header={
        <MobileTopHeader
          title={pageTitle}
          titleClassName="text-xl"
          leading={
            <Button asChild variant="ghost" size="icon-sm">
              <Link
                href={isOnboarding && !isEditing ? "/home" : "/my-shops"}
                aria-label={t("shop.backToShops")}
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
              </Link>
            </Button>
          }
          actions={
            <MobileHeaderAvatar
              label={pageTitle}
              icon={<HugeiconsIcon icon={Store04Icon} size={18} />}
            />
          }
        />
      }
      bottomBar={!isOnboarding ? <MobileBottomNavbar /> : undefined}
    >
      <div className="flex h-full flex-col">
        <div className="space-y-3 pb-5">
          <Badge className="uppercase">
            {isOnboarding ? t("shop.badgeOnboarding") : t("shop.badge")}
          </Badge>
          <p className="text-sm text-muted-foreground">
            {isEditing
              ? t("shop.editIntro")
              : isOnboarding
                ? t("shop.introOnboarding")
                : t("shop.intro")}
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
              name="shopAddress"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{t("shop.fields.shopAddress")}</FieldLabel>
                  <FieldContent>
                    <AddressField
                      value={{
                        address: field.value ?? "",
                        latitude: shopAddressLatitude ?? null,
                        longitude: shopAddressLongitude ?? null,
                        placeId: shopAddressPlaceId ?? null,
                      }}
                      onChange={(nextValue) => {
                        field.onChange(nextValue.address);
                        setValue("shopAddressLatitude", nextValue.latitude, {
                          shouldDirty: true,
                        });
                        setValue("shopAddressLongitude", nextValue.longitude, {
                          shouldDirty: true,
                        });
                        setValue("shopAddressPlaceId", nextValue.placeId, {
                          shouldDirty: true,
                        });
                      }}
                      onBlur={field.onBlur}
                      placeholder={t("shop.placeholders.shopAddress")}
                      invalid={fieldState.invalid}
                      messages={{
                        helperText: t("shop.addressField.helperText"),
                        useCurrentLocation: t(
                          "shop.addressField.useCurrentLocation",
                        ),
                        locating: t("shop.addressField.locating"),
                        searching: t("shop.addressField.searching"),
                        noResults: t("shop.addressField.noResults"),
                        apiUnavailable: t("shop.addressField.apiUnavailable"),
                        locationUnsupported: t(
                          "shop.addressField.locationUnsupported",
                        ),
                        locationDenied: t("shop.addressField.locationDenied"),
                        locationUnavailable: t(
                          "shop.addressField.locationUnavailable",
                        ),
                        locationAddressFailed: t(
                          "shop.addressField.locationAddressFailed",
                        ),
                        placeDetailsFailed: t(
                          "shop.addressField.placeDetailsFailed",
                        ),
                      }}
                    />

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

                const toggleValue = (value: ShopCategory) => {
                  if (selectedValues.includes(value)) {
                    field.onChange(
                      selectedValues.filter((item) => item !== value),
                    );
                    return;
                  }

                  field.onChange([...selectedValues, value]);
                };

                return (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{t("shop.fields.products")}</FieldLabel>

                    <FieldContent>
                      <div className="grid grid-cols-2 gap-3">
                        {categoryOptions.map((option) => {
                          const isSelected = selectedValues.includes(option.value);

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
                              field.onChange(file);
                              setFilePreview(file);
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
                            className="h-8 w-full text-xs font-semibold"
                            onClick={() => {
                              field.onChange(undefined);
                              setSavedImageUrl("");
                              setFilePreview(undefined);

                              if (fileInputRef.current) {
                                fileInputRef.current.value = "";
                              }
                            }}
                          >
                            <HugeiconsIcon icon={Cancel01Icon} size={14} />
                            {t("common.removeImage")}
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

          <div className="mt-auto space-y-3 pb-4">
            <Button
              type="submit"
              disabled={isSubmitting || isLoadingShop}
              className="h-14 w-full font-black"
            >
              {isLoadingShop
                ? t("common.loading")
                : isSubmitting
                  ? t("common.saving")
                  : isEditing
                    ? t("shop.submitEdit")
                    : t("shop.submit")}
              <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2" />
            </Button>

            {isOnboarding && !isEditing ? (
              <Button asChild variant="ghost" className="w-full">
                <Link href="/home">{t("shop.skipForNow")}</Link>
              </Button>
            ) : (
              <div className="grid gap-3">
                {shopId ? (
                  <Button asChild variant="outline" className="w-full">
                    <Link href={`/my-shops/${shopId}/products`}>
                      {t("shop.manageProducts")}
                    </Link>
                  </Button>
                ) : null}

                <Button asChild variant="ghost" className="w-full">
                  <Link href="/my-shops">{t("shop.backToShops")}</Link>
                </Button>
              </div>
            )}
          </div>
        </form>
      </div>
    </MobileContainer>
  );
}
