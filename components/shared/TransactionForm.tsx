"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import { 
  ArrowLeft01Icon,
  CheckCircle,
  CornIcon,
  Location01Icon,
  Plant01Icon,
  Store04Icon,
  TransactionHistoryIcon,
  ToolsIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { toast } from "sonner";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  createTransactionSchema,
  transactionCategoryValues,
  type TransactionFormValues,
} from "@/lib/formSchemas";

type ShopOption = {
  id: string;
  name: string;
};

type TransactionRouteResponse = {
  success?: boolean;
  message?: string;
  data?: {
    transactionId?: string;
  };
  error?: {
    fieldErrors?: Record<string, string[] | undefined>;
  };
};

type TransactionCategory = (typeof transactionCategoryValues)[number];

const categoryIcons: Record<TransactionCategory, typeof Plant01Icon> = {
  seeds: Plant01Icon,
  fertilizer: CornIcon,
  food: Store04Icon,
  medical: UserIcon,
  sale: Store04Icon,
  diesel: Location01Icon,
  repair: ToolsIcon,
  other: Store04Icon,
};

function getTodayDateInput() {
  return new Date().toISOString().slice(0, 10);
}

function getDefaultValues() {
  return {
    scope: "personal",
    shopId: "",
    type: "expense",
    category: "seeds",
    date: getTodayDateInput(),
    referenceName: "",
    referencePhone: "",
    note: "",
  } satisfies Omit<TransactionFormValues, "amount">;
}

export default function TransactionForm({ shops }: { shops: ShopOption[] }) {
  const t = useTranslations("Transactions");
  const v = useTranslations("Transactions.validation");

  const schema = useMemo(() => createTransactionSchema(v), [v]);
  const {
    control,
    handleSubmit,
    setError,
    setValue,
    reset,
    formState: { isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(),
    mode: "onBlur",
  });

  const scope = useWatch({ control, name: "scope" });
  const selectedCategory = useWatch({ control, name: "category" });

  const categoryOptions = transactionCategoryValues.map((value) => ({
    value,
    label: t(`categories.${value}`),
    icon: categoryIcons[value],
  }));

  async function onSubmit(values: TransactionFormValues) {
    const response = await fetch("/api/users/transactions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(values),
    });

    const result = (await response.json().catch(() => null)) as
      | TransactionRouteResponse
      | null;

    if (!response.ok || !result?.success) {
      Object.entries(result?.error?.fieldErrors ?? {}).forEach(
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

    toast.success(t("toast.saved"));
    reset(getDefaultValues());
  }

  return (
    <MobileContainer
      header={
        <MobileTopHeader
          title={t("title")} 
          leading={
            <Button asChild variant="ghost" size="icon-sm">
              <Link href="/transactions" aria-label={t("back")}>
                <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
              </Link>
            </Button>
          }
          actions={
            <MobileHeaderAvatar
              label={t("title")}
              icon={<HugeiconsIcon icon={TransactionHistoryIcon} size={16} />}
            />
          }
        />
      }
      bottomBar={<MobileBottomNavbar />}
    >
      <div className="flex flex-1 flex-col gap-4">
        <div className="space-y-3">
          <Badge>{t("eyebrow")}</Badge>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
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
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="income"  className="text-xs">
                          {t("type.income")}
                        </TabsTrigger>
                        <TabsTrigger value="expense"  className="text-xs">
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
                  name="referenceName"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>{t("fields.referenceName")}</FieldLabel>
                      <FieldContent>
                        <Input
                          {...field}
                          placeholder={t("placeholders.referenceName")}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </FieldContent>
                    </Field>
                  )}
                />
          

              <Controller
                name="referencePhone"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>{t("fields.referencePhone")}</FieldLabel>
                    <FieldContent>
                      <InputGroup>
                        <InputGroupAddon>+91</InputGroupAddon>
                        <InputGroupInput
                          {...field}
                          inputMode="numeric"
                          maxLength={10}
                          placeholder={t("placeholders.referencePhone")}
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
                      <Textarea {...field} placeholder={t("placeholders.note")} />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </FieldContent>
                  </Field>
                )}
              />

              <Button type="submit" disabled={isSubmitting} className="w-full">
                <HugeiconsIcon icon={CheckCircle} className="ml-2" />
                {isSubmitting ? t("savePending") : t("save")}
              </Button>
        </form>
      </div>
    </MobileContainer>
  );
}
