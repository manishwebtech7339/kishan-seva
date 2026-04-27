"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Add01Icon,
  ArrowLeft01FreeIcons,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  CheckCircle,
  Store04Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import MobileBottomNavbar from "@/components/shared/MobileBottomNavbar";
import MobileContainer from "@/components/shared/MobileContainer";
import MobileTopHeader from "@/components/shared/MobileTopHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  createProductSchema,
  productUnitValues,
  shopCategoryValues,
  type ProductFormValues,
} from "@/lib/formSchemas";
import { maxProductImages, type ProductApiResponse, type ProductDto, type ShopCategory } from "@/lib/types";
import { uploadImageFiles } from "@/lib/uploadImageFiles";

type ProductFormShop = {
  id: string;
  name: string;
  address: string;
  categories: ShopCategory[];
};

type ProductFormProps = {
  shop: ProductFormShop;
  product?: ProductDto;
};

type PendingImage = {
  id: string;
  file: File;
  previewUrl: string;
};

function getProductImageUrls(product?: ProductDto) {
  if (!product) {
    return [];
  }

  if (product.imageUrls.length > 0) {
    return product.imageUrls;
  }

  return product.imageUrl ? [product.imageUrl] : [];
}

function getDefaultValues(
  shop: ProductFormShop,
  product?: ProductDto,
): ProductFormValues {
  return {
    name: product?.name ?? "",
    images: [],
    imageUrls: getProductImageUrls(product),
    category: product?.category ?? shop.categories[0] ?? "",
    price: product?.price ?? 0,
    unit: product?.unit ?? "kg",
    stockQuantity: product?.stockQuantity ?? 0,
    description: product?.description ?? "",
    customFields: product?.customFields ?? [],
  };
}

export default function ProductForm({ shop, product }: ProductFormProps) {
  const t = useTranslations("Products");
  const categoryT = useTranslations("AuthProfile.shop.categories");
  const v = useTranslations("Products.validation");
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlsRef = useRef<string[]>([]);
  const isEditing = Boolean(product);
  const pageTitle = isEditing ? t("form.editTitle") : t("form.addTitle");
  const [savedImageUrls, setSavedImageUrls] = useState(() =>
    getProductImageUrls(product),
  );
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);

  const schema = useMemo(() => createProductSchema(v), [v]);
  const {
    control,
    clearErrors,
    handleSubmit,
    setError,
    setValue,
    formState: { isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(shop, product),
    mode: "onBlur",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "customFields",
  });

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current = [];
    };
  }, []);

  const totalImages = savedImageUrls.length + pendingImages.length;
  const canAddMoreImages = totalImages < maxProductImages;
  const suggestedCategories = shop.categories.length
    ? shop.categories
    : shopCategoryValues;

  function getCategoryLabel(category: string) {
    if (shopCategoryValues.includes(category as ShopCategory)) {
      return categoryT(category as ShopCategory);
    }

    return category;
  }

  function syncPendingImages(nextPendingImages: PendingImage[]) {
    setPendingImages(nextPendingImages);
    setValue(
      "images",
      nextPendingImages.map((item) => item.file),
      { shouldValidate: true },
    );
    clearErrors("images");
  }

  function createPendingImage(file: File): PendingImage {
    const previewUrl = URL.createObjectURL(file);
    previewUrlsRef.current.push(previewUrl);

    return {
      id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
      file,
      previewUrl,
    };
  }

  function revokePreviewUrl(previewUrl: string) {
    URL.revokeObjectURL(previewUrl);
    previewUrlsRef.current = previewUrlsRef.current.filter(
      (value) => value !== previewUrl,
    );
  }

  function handleImageSelection(fileList?: FileList | null) {
    const selectedFiles = Array.from(fileList ?? []);

    if (selectedFiles.length === 0) {
      return;
    }

    const remainingSlots = maxProductImages - totalImages;

    if (remainingSlots <= 0) {
      setError("images", {
        type: "manual",
        message: v("maxProductImages", { count: maxProductImages }),
      });
      toast.error(t("form.toast.maxImages", { count: maxProductImages }));
      return;
    }

    if (selectedFiles.length > remainingSlots) {
      toast.error(t("form.toast.maxImages", { count: maxProductImages }));
    }

    const nextPendingImages = [
      ...pendingImages,
      ...selectedFiles
        .slice(0, remainingSlots)
        .map((file) => createPendingImage(file)),
    ];

    syncPendingImages(nextPendingImages);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function removeSavedImage(index: number) {
    const nextImageUrls = savedImageUrls.filter((_, itemIndex) => itemIndex !== index);
    setSavedImageUrls(nextImageUrls);
    setValue("imageUrls", nextImageUrls, { shouldValidate: true });
    clearErrors("imageUrls");
  }

  function removePendingImage(imageId: string) {
    const imageToRemove = pendingImages.find((item) => item.id === imageId);

    if (!imageToRemove) {
      return;
    }

    revokePreviewUrl(imageToRemove.previewUrl);
    syncPendingImages(
      pendingImages.filter((item) => item.id !== imageToRemove.id),
    );
  }

  async function onSubmit(values: ProductFormValues) {
    try {
      const uploadedImageUrls =
        pendingImages.length > 0
          ? await uploadImageFiles(
              pendingImages.map((item) => item.file),
              {
                folder: `/kishan-seva/shops/${shop.id}/products`,
                uploadFailedMessage: t("form.toast.imageUploadFailed"),
              },
            )
          : [];

      const imageUrls = [...(values.imageUrls ?? []), ...uploadedImageUrls];

      const response = await fetch(
        product
          ? `/api/users/shops/${shop.id}/products/${product.id}`
          : `/api/users/shops/${shop.id}/products`,
        {
          method: product ? "PUT" : "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({
            ...values,
            images: [],
            imageUrls,
          }),
        },
      );

      const result = (await response.json().catch(() => null)) as
        | ProductApiResponse
        | null;

      if (!response.ok || !result?.success) {
        const fieldErrors =
          result?.success === false ? result.error?.fieldErrors : undefined;

        Object.entries(fieldErrors ?? {}).forEach(([fieldName, messages]) => {
          const message = messages?.[0];

          if (message) {
            setError(fieldName as keyof ProductFormValues, {
              type: "server",
              message,
            });
          }
        });

        throw new Error(result?.message || t("form.toast.saveFailed"));
      }

      toast.success(
        product ? t("form.toast.updated") : t("form.toast.created"),
      );
      router.push(`/my-shops/${shop.id}/products/${result.data.product.id}`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("form.toast.saveFailed"),
      );
    }
  }

  return (
    <MobileContainer
      header={
        <MobileTopHeader
          title={pageTitle}
          leading={
            <Button asChild variant="ghost" size="icon-sm">
              <Link
                href={
                  product
                    ? `/my-shops/${shop.id}/products/${product.id}`
                    : `/my-shops/${shop.id}/products`
                }
                aria-label={t("form.back")}
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
              </Link>
            </Button>
          }
          actions={
            <Button
              type="submit"
              form="product-form"
              variant="ghost"
              size="sm"
              disabled={isSubmitting}
            >
              {t("form.saveAction")}
            </Button>
          }
        />
      }
      bottomBar={<MobileBottomNavbar />}
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-background pb-5"
    >
      <div className="flex h-full flex-col gap-4">
        <section className="space-y-3 px-1">
          <Badge variant="secondary">{shop.name}</Badge>
          <p className="text-sm text-muted-foreground">
            {isEditing
              ? t("form.editDescription")
              : t("form.addDescription", { shop: shop.name })}
          </p>
        </section>

        <form
          id="product-form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex grow flex-col gap-4"
        >
          <Card>
            <CardContent className="space-y-4">
              <Controller
                name="images"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel className="text-sm">
                      {t("form.fields.productImages")}
                    </FieldLabel>

                    <FieldContent>
                      <div className="space-y-3 rounded-md border border-dashed border-border bg-muted/40 p-2.5">
                        <div className="flex items-start gap-2">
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
                              multiple
                              name={field.name}
                              onBlur={field.onBlur}
                              onChange={(event) =>
                                handleImageSelection(event.target.files)
                              }
                              disabled={!canAddMoreImages || isSubmitting}
                              className="h-8 rounded-md bg-background px-2 py-1 text-xs font-medium"
                              aria-label={t("form.fields.productImages")}
                            />

                            <small className="ps-3 text-muted-foreground">
                              {t("form.fields.productImagesHelper", {
                                count: maxProductImages,
                              })}
                            </small>
                          </div>

                          <Badge variant="secondary" className="shrink-0">
                            {t("form.fields.productImagesCount", {
                              count: totalImages,
                              max: maxProductImages,
                            })}
                          </Badge>
                        </div>

                        {totalImages > 0 ? (
                          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                            {savedImageUrls.map((imageUrl, index) => (
                              <div
                                key={`${imageUrl}-${index}`}
                                className="space-y-1"
                              >
                                <div className="relative aspect-square overflow-hidden rounded-md bg-background">
                                  <Image
                                    src={imageUrl}
                                    alt={product?.name ?? t("form.imageAlt")}
                                    fill
                                    unoptimized
                                    className="object-cover"
                                  />

                                  <Button
                                    type="button"
                                    variant="secondary"
                                    size="icon-sm"
                                    className="absolute right-1 top-1 size-6 rounded-full"
                                    onClick={() => removeSavedImage(index)}
                                    aria-label={t("form.removeImage")}
                                  >
                                    <HugeiconsIcon
                                      icon={Cancel01Icon}
                                      size={14}
                                    />
                                  </Button>
                                </div>
                              </div>
                            ))}

                            {pendingImages.map((image) => (
                              <div key={image.id} className="space-y-1">
                                <div className="relative aspect-square overflow-hidden rounded-md bg-background">
                                  <Image
                                    src={image.previewUrl}
                                    alt={product?.name ?? t("form.imageAlt")}
                                    fill
                                    unoptimized
                                    className="object-cover"
                                  />

                                  <Button
                                    type="button"
                                    variant="secondary"
                                    size="icon-sm"
                                    className="absolute right-1 top-1 size-6 rounded-full"
                                    onClick={() => removePendingImage(image.id)}
                                    aria-label={t("form.removeImage")}
                                  >
                                    <HugeiconsIcon
                                      icon={Cancel01Icon}
                                      size={14}
                                    />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : null}

                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </div>
                    </FieldContent>
                  </Field>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-5">
              <Controller
                name="name"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{t("form.fields.name")}</FieldLabel>
                    <FieldContent>
                      <Input
                        {...field}
                        placeholder={t("form.placeholders.name")}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldContent>
                  </Field>
                )}
              />

              <Controller
                name="category"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{t("form.fields.category")}</FieldLabel>
                    <FieldContent>
                      <div className="flex flex-wrap gap-2">
                        {suggestedCategories.map((category) => (
                          <Button
                            key={category}
                            type="button"
                            size="sm"
                            variant={
                              field.value === category ? "default" : "outline"
                            }
                            onClick={() =>
                              setValue("category", category, {
                                shouldValidate: true,
                              })
                            }
                          >
                            {getCategoryLabel(category)}
                          </Button>
                        ))}
                      </div>

                      <Input
                        {...field}
                        placeholder={t("form.placeholders.category")}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldContent>
                  </Field>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <Controller
                  name="price"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>{t("form.fields.price")}</FieldLabel>
                      <FieldContent>
                        <InputGroup>
                          <InputGroupAddon>Rs</InputGroupAddon>
                          <InputGroupInput
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="0.01"
                            value={field.value ?? ""}
                            onBlur={field.onBlur}
                            onChange={(event) => field.onChange(event.target.value)}
                            placeholder={t("form.placeholders.price")}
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
                  name="unit"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>{t("form.fields.unit")}</FieldLabel>
                      <FieldContent>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="w-full capitalize">
                            <SelectValue placeholder={t("form.fields.unit")} />
                          </SelectTrigger>
                          <SelectContent>
                            {productUnitValues.map((unit) => (
                              <SelectItem key={unit} value={unit} className="capitalize">
                                {t(`units.${unit}`)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </FieldContent>
                    </Field>
                  )}
                />
              </div>

              <Controller
                name="stockQuantity"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{t("form.fields.stockQuantity")}</FieldLabel>
                    <FieldContent>
                      <Input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        value={field.value ?? ""}
                        onBlur={field.onBlur}
                        onChange={(event) => field.onChange(event.target.value)}
                        placeholder={t("form.placeholders.stockQuantity")}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldContent>
                  </Field>
                )}
              />

              <Controller
                name="description"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{t("form.fields.description")}</FieldLabel>
                    <FieldContent>
                      <Textarea
                        {...field}
                        placeholder={t("form.placeholders.description")}
                        rows={4}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldContent>
                  </Field>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4>{t("form.customFields.title")}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t("form.customFields.description")}
                  </p>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="icon-lg"
                  onClick={() => append({ name: "", value: "" })}
                  aria-label={t("form.customFields.add")}
                >
                  <HugeiconsIcon icon={Add01Icon} size={16} />
                </Button>
              </div>

              {fields.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t("form.customFields.empty")}
                </p>
              ) : (
                <div className="space-y-4">
                  {fields.map((item, index) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-2 rounded-md border-b border-border bg-muted/30 pb-2"
                    >
                      <Controller
                        name={`customFields.${index}.name`}
                        control={control}
                        render={({ field, fieldState }) => (
                          <div className="space-y-1">
                            <Input
                              {...field}
                              aria-label={t("form.customFields.fieldName")}
                              placeholder={t(
                                "form.customFields.fieldNamePlaceholder",
                              )}
                              className="h-9"
                            />
                            {fieldState.invalid ? (
                              <p className="text-xs text-destructive">
                                {fieldState.error?.message}
                              </p>
                            ) : null}
                          </div>
                        )}
                      />

                      <Controller
                        name={`customFields.${index}.value`}
                        control={control}
                        render={({ field, fieldState }) => (
                          <div className="space-y-1">
                            <Input
                              {...field}
                              aria-label={t("form.customFields.fieldValue")}
                              placeholder={t(
                                "form.customFields.fieldValuePlaceholder",
                              )}
                              className="h-9"
                            />
                            {fieldState.invalid ? (
                              <p className="text-xs text-destructive">
                                {fieldState.error?.message}
                              </p>
                            ) : null}
                          </div>
                        )}
                      />

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="mt-0.5 text-destructive hover:text-destructive"
                        onClick={() => remove(index)}
                        aria-label={t("form.customFields.remove")}
                      >
                        <HugeiconsIcon icon={Cancel01Icon} size={16} />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="mt-auto space-y-3 pb-4">
            <Button type="submit" disabled={isSubmitting} className="h-14 w-full">
              <HugeiconsIcon icon={CheckCircle} size={18} />
              {isSubmitting
                ? t("form.saving")
                : isEditing
                  ? t("form.update")
                  : t("form.save")}
            </Button>

            <Button asChild variant="outline" className="w-full">
              <Link
                href={
                  product
                    ? `/my-shops/${shop.id}/products/${product.id}`
                    : `/my-shops/${shop.id}/products`
                }
              >
                <HugeiconsIcon icon={ArrowLeft01FreeIcons} size={16} />
                {t("form.back")}
              </Link>
            </Button>
          </div>
        </form>
      </div>
    </MobileContainer>
  );
}
