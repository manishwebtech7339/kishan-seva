"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  Cancel01Icon,
  CheckCircle,
  CornIcon,
  Location01Icon,
  Plant01Icon,
  Store04Icon,
  ToolsIcon,
  UserIcon,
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
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  createTransactionSchema,
  type TransactionFormValues,
} from "@/lib/formSchemas";
import {
  defaultTransactionCategory,
  transactionCategoryValues,
  type CreateTransactionApiResponse,
  type TransactionCategory,
} from "@/lib/types";
import { compressImage } from "@/lib/compressImage";
import { uploadImageFile } from "@/lib/uploadImageFiles";
import ImageKitIoTag from "@/components/shared/ImageKitIoTag";
import TransactionDetailsModal, {
  type TransactionDetails,
} from "@/components/shared/TransactionDetailsModal";

type ShopOption = {
  id: string;
  name: string;
};

type ContactOption = {
  id: string;
  name: string;
  phone: string | null;
};

type TransactionFormInitialValues = TransactionFormValues;

type TransactionFormProps = {
  shops: ShopOption[];
  transactionId?: string;
  initialValues?: TransactionFormInitialValues;
};

const categoryIcons: Record<TransactionCategory, typeof Plant01Icon> = {
  seeds: Plant01Icon,
  fertilizer: CornIcon,
  food: Store04Icon,
  clothing: UserIcon,
  household: Store04Icon,
  education: UserIcon,
  medical: UserIcon,
  sale: Store04Icon,
  transport: Location01Icon,
  diesel: Location01Icon,
  repair: ToolsIcon,
  other: Store04Icon,
};

const maxBillImageSizeMB = 5;
const maxBillImageSizeBytes = maxBillImageSizeMB * 1024 * 1024;

function getTodayDateInput() {
  return new Date().toISOString().slice(0, 10);
}

function getDefaultValues(
  settings?: Partial<
    Pick<
      TransactionFormValues,
      | "scope"
      | "shopId"
      | "type"
      | "amount"
      | "category"
      | "date"
      | "contactId"
      | "contactName"
      | "contactPhone"
      | "note"
      | "billImageUrl"
    >
  >,
) {
  const scope = settings?.scope ?? "personal";

  return {
    scope,
    shopId: scope === "shop" ? settings?.shopId ?? "" : "",
    type: settings?.type ?? "expense",
    amount: settings?.amount,
    category: settings?.category ?? defaultTransactionCategory,
    date: settings?.date ?? getTodayDateInput(),
    contactId: settings?.contactId ?? "",
    contactName: settings?.contactName ?? "",
    contactPhone: settings?.contactPhone ?? "",
    note: settings?.note ?? "",
    billImage: undefined,
    billImageUrl: settings?.billImageUrl ?? "",
  } satisfies Partial<TransactionFormValues>;
}

export default function TransactionForm({
  shops,
  transactionId,
  initialValues,
}: TransactionFormProps) {
  const router = useRouter();
  const t = useTranslations("Transactions");
  const v = useTranslations("Transactions.validation");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const contactSearchRequestIdRef = useRef(0);
  const isEditMode = Boolean(transactionId);
  const [savedBillImageUrl, setSavedBillImageUrl] = useState(
    initialValues?.billImageUrl ?? "",
  );
  const [pendingBillImage, setPendingBillImage] = useState<{
    file: File;
    previewUrl: string;
  } | null>(null);
  const [contactOptions, setContactOptions] = useState<ContactOption[]>([]);
  const [isContactSearchOpen, setIsContactSearchOpen] = useState(false);
  const [isContactSearching, setIsContactSearching] = useState(false);
  const [createdTransaction, setCreatedTransaction] =
    useState<TransactionDetails | null>(null);

  const schema = useMemo(() => createTransactionSchema(v), [v]);
  const {
    control,
    handleSubmit,
    clearErrors,
    setError,
    setValue,
    reset,
    formState: { isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(initialValues),
    mode: "onBlur",
  });

  const scope = useWatch({ control, name: "scope" });
  const selectedCategory = useWatch({ control, name: "category" });
  const contactName = useWatch({ control, name: "contactName" }) ?? "";

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const search = contactName.trim();
    const requestId = contactSearchRequestIdRef.current + 1;
    contactSearchRequestIdRef.current = requestId;
    const abortController = new AbortController();

    if (search.length < 2) {
      setContactOptions([]);
      setIsContactSearching(false);
      return () => abortController.abort();
    }

    setIsContactSearching(false);

    const timeout = window.setTimeout(async () => {
      try {
        setIsContactSearching(true);
        const response = await fetch(
          `/api/users/contacts?search=${encodeURIComponent(search)}`,
          { signal: abortController.signal },
        );
        const result = (await response.json().catch(() => null)) as
          | {
              success: true;
              data: { contacts: ContactOption[] };
            }
          | null;

        if (response.ok && result?.success) {
          setContactOptions(result.data.contacts);
        }
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setContactOptions([]);
        }
      } finally {
        if (contactSearchRequestIdRef.current === requestId) {
          setIsContactSearching(false);
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      abortController.abort();
    };
  }, [contactName]);

  const categoryOptions = transactionCategoryValues.map((value) => ({
    value,
    label: t(`categories.${value}`),
    icon: categoryIcons[value],
  }));

  function clearPendingBillImage() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPendingBillImage(null);
    setValue("billImage", undefined, { shouldValidate: true });
  }

  async function handleBillImageSelection(fileList?: FileList | null) {
    const file = fileList?.[0];

    if (!file) {
      return;
    }

    if (file.size > maxBillImageSizeBytes) {
      setError("billImage", {
        type: "manual",
        message: v("maxBillImageSize", { count: maxBillImageSizeMB }),
      });
      toast.error(t("toast.maxBillImageSize", { count: maxBillImageSizeMB }));

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    try {
      const compressedFile = await compressImage(file, {
        maxWidthOrHeight: 1280,
        maxSizeMB: 1,
        useWebWorker: true,
      });
      const previewUrl = URL.createObjectURL(compressedFile);

      clearPendingBillImage();
      previewUrlRef.current = previewUrl;
      setPendingBillImage({
        file: compressedFile,
        previewUrl,
      });
      setSavedBillImageUrl("");
      setValue("billImage", compressedFile, { shouldValidate: true });
      setValue("billImageUrl", "", { shouldValidate: true });
      clearErrors(["billImage", "billImageUrl"]);
    } catch {
      setError("billImage", {
        type: "manual",
        message: t("toast.imageUploadFailed"),
      });
      toast.error(t("toast.imageUploadFailed"));
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function removeBillImage() {
    clearPendingBillImage();
    setSavedBillImageUrl("");
    setValue("billImageUrl", "", { shouldValidate: true });
    clearErrors(["billImage", "billImageUrl"]);
  }

  async function onSubmit(values: TransactionFormValues) {
    let billImageUrl = savedBillImageUrl || values.billImageUrl || "";

    try {
      if (pendingBillImage) {
        billImageUrl = await uploadImageFile(pendingBillImage.file, {
          folder: "/kishan-seva/transactions/bills",
          uploadFailedMessage: t("toast.imageUploadFailed"),
        });
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("toast.imageUploadFailed"),
      );
      return;
    }

    const response = await fetch(
      transactionId
        ? `/api/users/transactions/${transactionId}`
        : "/api/users/transactions",
      {
        method: transactionId ? "PUT" : "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          billImage: undefined,
          billImageUrl,
        }),
      },
    );

    const result = (await response.json().catch(() => null)) as
      | CreateTransactionApiResponse
      | null;

    if (!response.ok || !result?.success) {
      const fieldErrors =
        result?.success === false ? result.error?.fieldErrors : undefined;

      Object.entries(fieldErrors ?? {}).forEach(
        ([fieldName, messages]) => {
          const message = messages?.[0];

          if (message) {
            setError(fieldName as keyof TransactionFormValues, {
              type: "server",
              message,
            });
          }
        },
      );

      toast.error(result?.message || t("toast.saveFailed"));
      return;
    }

    toast.success(isEditMode ? t("toast.updated") : t("toast.saved"));

    if (isEditMode) {
      router.push("/transactions");
      router.refresh();
      return;
    }

    setCreatedTransaction({
      ...result.data.transaction,
      categoryLabel: t(`categories.${result.data.transaction.category}`),
    });
    router.refresh();

    reset(
      getDefaultValues({
        scope: values.scope,
        shopId: values.shopId,
        type: values.type,
        category: values.category,
      }),
    );
    setSavedBillImageUrl("");
    clearPendingBillImage();
  }

  return (
    <MobileContainer>
      <div className="flex flex-1 flex-col gap-4">
        <div className="space-y-3">
          <Badge>{t("eyebrow")}</Badge>
          <p className="text-sm text-muted-foreground">
            {isEditMode ? t("editDescription") : t("description")}
          </p>
        </div>

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex items-center gap-2">
            <Controller
              name="scope"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldContent>
                    <Tabs
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);

                        if (value === "personal") {
                          setValue("shopId", "");
                        }
                      }}
                    >
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="personal" className="text-xs">
                          {t("scope.personal")}
                        </TabsTrigger>
                        <TabsTrigger value="shop" className="text-xs">{t("scope.shop")}</TabsTrigger>
                      </TabsList>
                    </Tabs>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </FieldContent>
                </Field>
              )}
            />

            <Controller
              name="type"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldContent>
                    <Tabs value={field.value} onValueChange={field.onChange}>
                      <TabsList className="grid h-auto w-full grid-cols-2 rounded-xl border bg-muted/70 p-1.5">
                        <TabsTrigger
                          value="income"
                          className="h-14 rounded-lg text-base font-semibold transition-all duration-200 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-sm"
                        >
                          <HugeiconsIcon icon={ArrowDown01Icon} size={20} />
                          {t("type.income")}
                        </TabsTrigger>
                        <TabsTrigger
                          value="expense"
                          className="h-14 rounded-lg text-base font-semibold transition-all duration-200 data-active:bg-destructive data-active:text-destructive-foreground data-active:shadow-sm"
                        >
                          <HugeiconsIcon icon={ArrowUp01Icon} size={20} />
                          {t("type.expense")}
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </FieldContent>
                </Field>
              )}
            />
          </div>

              {scope === "shop" ? (
                <Controller
                  name="shopId"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>{t("fields.shop")}</FieldLabel>
                      <FieldContent>
                        {shops.length > 0 ? (
                          <Select
                            value={field.value || ""}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder={t("placeholders.shop")} />
                            </SelectTrigger>
                            <SelectContent>
                              {shops.map((shop) => (
                                <SelectItem key={shop.id} value={shop.id}>
                                  {shop.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <div className="space-y-3 rounded-md border p-4">
                            <div>
                              <p className="font-medium">{t("emptyShop.title")}</p>
                              <p className="text-sm text-muted-foreground">
                                {t("emptyShop.description")}
                              </p>
                            </div>
                            <Button asChild variant="outline" className="w-full">
                              <Link href="/my-shops/new">{t("emptyShop.cta")}</Link>
                            </Button>
                          </div>
                        )}
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </FieldContent>
                    </Field>
                  )}
                />
              ) : null}

              <Controller
                name="amount"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{t("fields.amount")}</FieldLabel>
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
                          placeholder={t("placeholders.amount")}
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
                name="note"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{t("fields.note")}</FieldLabel>
                    <FieldContent>
                      <Input {...field} placeholder={t("placeholders.note")} />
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
                    <FieldLabel>{t("fields.category")}</FieldLabel>
                    <FieldContent>
                      <div className="grid gap-2 grid-cols-4">
                        {categoryOptions.map((option) => (
                          <Button
                            key={option.value}
                            type="button"
                            variant={
                              selectedCategory === option.value
                                ? "default"
                                : "outline"
                            }
                            className="h-auto flex-col p-2 rounded-lg text-xs"
                            onClick={() => field.onChange(option.value)}
                          >
                            <HugeiconsIcon icon={option.icon} size={16} />
                            <span>{option.label}</span>
                          </Button>
                        ))}
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldContent>
                  </Field>
                )}
              />

             
                <Controller
                  name="date"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>{t("fields.date")}</FieldLabel>
                      <FieldContent>
                        <Input type="date" {...field} />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </FieldContent>
                    </Field>
                  )}
                />

              <Controller
                name="billImage"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{t("fields.billImage")}</FieldLabel>
                    <FieldContent>
                      <div className="space-y-3 rounded-md border border-dashed bg-muted/40 p-3">
                        <Input
                          ref={(node) => {
                            fileInputRef.current = node;
                            field.ref(node);
                          }}
                          type="file"
                          accept="image/*"
                          name={field.name}
                          onBlur={field.onBlur}
                          onChange={(event) =>
                            handleBillImageSelection(event.target.files)
                          }
                          disabled={isSubmitting}
                          aria-label={t("fields.billImage")}
                        />

                        <small className="block text-muted-foreground">
                          {t("fields.billImageHelper", {
                            count: maxBillImageSizeMB,
                          })}
                        </small>

                        {pendingBillImage || savedBillImageUrl ? (
                          <div className="relative aspect-video overflow-hidden rounded-md border bg-background">
                            {pendingBillImage ? (
                              <Image
                                src={pendingBillImage.previewUrl}
                                alt={t("fields.billImage")}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <ImageKitIoTag
                                src={savedBillImageUrl}
                                alt={t("fields.billImage")}
                                fill
                                className="object-cover"
                              />
                            )}

                            <Button
                              type="button"
                              variant="secondary"
                              size="icon-sm"
                              className="absolute right-2 top-2 size-7 rounded-full"
                              onClick={removeBillImage}
                              aria-label={t("fields.removeBillImage")}
                            >
                              <HugeiconsIcon icon={Cancel01Icon} size={14} />
                            </Button>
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

              <section className="space-y-3 border-t pt-4">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold">
                    {t("contact.title")}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {t("contact.description")}
                  </p>
                </div>

                <Controller
                  name="contactId"
                  control={control}
                  render={({ field }) => (
                    <input type="hidden" name={field.name} value={field.value ?? ""} />
                  )}
                />

                <Controller
                  name="contactName"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>{t("fields.contactName")}</FieldLabel>
                      <FieldContent>
                        <div className="relative">
                          <Input
                            {...field}
                            autoComplete="off"
                            className={isContactSearching ? "pr-10" : undefined}
                            placeholder={t("placeholders.contactName")}
                            onFocus={() => setIsContactSearchOpen(true)}
                            onBlur={() => {
                              window.setTimeout(
                                () => setIsContactSearchOpen(false),
                                120,
                              );
                              field.onBlur();
                            }}
                            onChange={(event) => {
                              field.onChange(event.target.value);
                              setValue("contactId", "", {
                                shouldValidate: false,
                              });
                              setIsContactSearchOpen(true);
                            }}
                          />

                          {isContactSearching ? (
                            <Spinner className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          ) : null}

                          {isContactSearchOpen && contactOptions.length > 0 ? (
                            <div className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-lg">
                              {contactOptions.map((contact) => (
                                <button
                                  key={contact.id}
                                  type="button"
                                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-accent"
                                  onMouseDown={(event) => event.preventDefault()}
                                  onClick={() => {
                                    setValue("contactId", contact.id, {
                                      shouldValidate: true,
                                    });
                                    setValue("contactName", contact.name, {
                                      shouldValidate: true,
                                    });
                                    setValue(
                                      "contactPhone",
                                      contact.phone ?? "",
                                      { shouldValidate: true },
                                    );
                                    setIsContactSearchOpen(false);
                                  }}
                                >
                                  <span className="min-w-0">
                                    <span className="block truncate font-medium">
                                      {contact.name}
                                    </span>
                                    {contact.phone ? (
                                      <span className="block text-xs text-muted-foreground">
                                        +91 {contact.phone}
                                      </span>
                                    ) : null}
                                  </span>
                                  <Badge variant="secondary">
                                    {t("contact.select")}
                                  </Badge>
                                </button>
                              ))}
                            </div>
                          ) : null}
                        </div>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </FieldContent>
                    </Field>
                  )}
                />

                <Controller
                  name="contactPhone"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>{t("fields.contactPhone")}</FieldLabel>
                      <FieldContent>
                        <InputGroup>
                          <InputGroupAddon>+91</InputGroupAddon>
                          <InputGroupInput
                            {...field}
                            inputMode="numeric"
                            maxLength={10}
                            placeholder={t("placeholders.contactPhone")}
                            onChange={(event) => {
                              field.onChange(event.target.value);
                              setValue("contactId", "", {
                                shouldValidate: false,
                              });
                            }}
                          />
                        </InputGroup>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </FieldContent>
                    </Field>
                  )}
                />
              </section>

              <div className="sticky -bottom-4.5 -mx-2 border-t bg-background/40 px-2 py-3">
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  <HugeiconsIcon icon={CheckCircle} className="ml-2" />
                  {isSubmitting
                    ? t("savePending")
                    : isEditMode
                      ? t("update")
                      : t("save")}
                </Button>
              </div>
        </form>
      </div>
      <TransactionDetailsModal
        open={createdTransaction !== null}
        transaction={createdTransaction}
        onOpenChange={(open) => {
          if (!open) {
            setCreatedTransaction(null);
          }
        }}
        variant="success"
      />
    </MobileContainer>
  );
}
