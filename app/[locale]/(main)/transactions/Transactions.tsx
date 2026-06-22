"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { format, isSameDay, startOfDay, subDays } from "date-fns";
import { useTranslations } from "next-intl";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  Calendar03Icon,
  CornIcon,
  FilterHorizontalIcon,
  Location01Icon,
  Plant01Icon, 
  Search01Icon,
  Store04Icon,
  ToolsIcon,
  TransactionHistoryIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/formatCurrency";
import type { ApiResponse } from "@/lib/common/api-response";
import {
  type TransactionCategory,
  type TransactionScope,
  type TransactionType,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import TransactionDetailsModal from "@/components/shared/TransactionDetailsModal";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

type TransactionHistoryItem = {
  id: string;
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  scope: TransactionScope;
  date: string;
  note: string | null;
  shopId: string | null;
  shopName: string | null;
  contactId: string | null;
  contactName: string | null;
  contactPhone: string | null;
  contactPendingBalance: number | null;
  billImageUrl: string | null;
};

type ShopFilterItem = {
  id: string;
  name: string;
};

type TransactionsHistoryViewProps = {
  transactions: TransactionHistoryItem[];
  shops: ShopFilterItem[];
  initialFromMonth: string;
  initialToMonth: string;
};

type DecoratedTransaction = TransactionHistoryItem & {
  categoryLabel: string;
  parsedDate: Date;
  title: string;
  supportingText: string | null;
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

const categoryColorClasses: Record<TransactionCategory, string> = {
  seeds: "bg-emerald-50 text-emerald-600",
  fertilizer: "bg-emerald-50 text-emerald-600",
  food: "bg-violet-50 text-violet-600",
  clothing: "bg-pink-50 text-pink-600",
  household: "bg-teal-50 text-teal-600",
  education: "bg-blue-50 text-blue-600",
  medical: "bg-rose-50 text-rose-600",
  sale: "bg-indigo-50 text-indigo-600",
  transport: "bg-cyan-50 text-cyan-600",
  diesel: "bg-amber-50 text-amber-600",
  repair: "bg-orange-50 text-orange-600",
  other: "bg-sky-50 text-sky-600",
};

function normalizeSearchValue(value: string) {
  return value.trim().toLowerCase();
}

function getTransactionTitle(
  transaction: TransactionHistoryItem,
  categoryLabel: string,
) {
  const note = transaction.note?.trim();
  const contactName = transaction.contactName?.trim();

  if (note) {
    return note;
  }

  if (contactName) {
    return contactName;
  }

  return categoryLabel;
}

function getSupportingText(
  transaction: TransactionHistoryItem,
  title: string,
  categoryLabel: string,
) {
  const contactName = transaction.contactName?.trim();
  const note = transaction.note?.trim();

  if (contactName && contactName !== title) {
    return contactName;
  }

  if (note && note !== title) {
    return note;
  }

  if (transaction.shopName && transaction.shopName !== title) {
    return transaction.shopName;
  }

  if (categoryLabel !== title) {
    return categoryLabel;
  }

  return null;
}

function getDayLabel(date: Date, todayLabel: string, yesterdayLabel: string) {
  const today = new Date();
  const yesterday = subDays(today, 1);

  if (isSameDay(date, today)) {
    return todayLabel;
  }

  if (isSameDay(date, yesterday)) {
    return yesterdayLabel;
  }

  return format(date, "dd MMM yyyy").toUpperCase();
}

function getMonthRangeLabel(
  fromMonth: string,
  toMonth: string,
  separator: string,
) {
  const range = normalizeMonthRange(fromMonth, toMonth);
  const fromLabel = formatMonthLabel(range.fromMonth);
  const toLabel = formatMonthLabel(range.toMonth);

  if (fromLabel === toLabel) {
    return fromLabel;
  }

  return `${fromLabel} ${separator} ${toLabel}`;
}

function formatMonthLabel(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);

  return format(new Date(year, month - 1, 1), "MMMM yyyy");
}

function normalizeMonthRange(fromMonth: string, toMonth: string) {
  if (fromMonth <= toMonth) {
    return { fromMonth, toMonth };
  }

  return { fromMonth: toMonth, toMonth: fromMonth };
}

export default function TransactionsHistoryView({
  transactions: initialTransactions,
  shops: initialShops,
  initialFromMonth,
  initialToMonth,
}: TransactionsHistoryViewProps) {
  const t = useTranslations("Transactions"); 
  const router = useRouter();
  const hasHydrated = useRef(false);
  const [search, setSearch] = useState("");
  const [scopeFilter, setScopeFilter] = useState<"all" | TransactionScope>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [shopFilter, setShopFilter] = useState<"all" | string>("all");
  const [transactions, setTransactions] = useState(initialTransactions);
  const [shops, setShops] = useState(initialShops);
  const [fromMonth, setFromMonth] = useState(initialFromMonth);
  const [toMonth, setToMonth] = useState(initialToMonth);
  const [isLoadingRange, setIsLoadingRange] = useState(false);
  const [rangeError, setRangeError] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<DecoratedTransaction | null>(null);
  const deferredSearch = useDeferredValue(search);

  const detailsOpen = selectedTransaction !== null;

  const rangeSummary = useMemo(() => {
    return transactions.reduce(
      (summary, transaction) => {
        if (transaction.type === "income") {
          summary.income += transaction.amount;
        } else {
          summary.expense += transaction.amount;
        }

        return summary;
      },
      {
        income: 0,
        expense: 0,
      },
    );
  }, [transactions]);

  function handleDetailsOpenChange(open: boolean) {
    if (!open) {
      setSelectedTransaction(null);
    }
  }

  function handleTransactionDeleted(transactionId: string) {
    setTransactions((currentTransactions) =>
      currentTransactions.filter((transaction) => transaction.id !== transactionId),
    );
    setSelectedTransaction(null);
    router.refresh();
  }

  useEffect(() => {
    if (!hasHydrated.current) {
      hasHydrated.current = true;
      return;
    }

    const controller = new AbortController();
    const range = normalizeMonthRange(fromMonth, toMonth);

    async function loadTransactions() {
      setIsLoadingRange(true);
      setRangeError(null);

      const params = new URLSearchParams(range);
      const response = await fetch(`/api/users/transactions?${params}`, {
        signal: controller.signal,
      });
      const result = (await response.json().catch(() => null)) as
        | ApiResponse<{
            shops: ShopFilterItem[];
            transactions: TransactionHistoryItem[];
          }>
        | null;

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.success === false
            ? result.message
            : t("history.loadFailed"),
        );
      }

      setShops(result.data.shops);
      setTransactions(result.data.transactions);
    }

    void loadTransactions()
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }

        setRangeError(
          error instanceof Error ? error.message : t("history.loadFailed"),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingRange(false);
        }
      });

    return () => controller.abort();
  }, [fromMonth, t, toMonth]);

  const decoratedTransactions = useMemo<DecoratedTransaction[]>(() => {
    return transactions.map((transaction) => {
      const categoryLabel = t(`categories.${transaction.category}`);
      const title = getTransactionTitle(transaction, categoryLabel);

      return {
        ...transaction,
        categoryLabel,
        parsedDate: new Date(transaction.date),
        title,
        supportingText: getSupportingText(transaction, title, categoryLabel),
      };
    });
  }, [t, transactions]);

  const filteredTransactions = useMemo(() => {
    const normalizedQuery = normalizeSearchValue(deferredSearch);

    return decoratedTransactions.filter((transaction) => {
      if (scopeFilter !== "all" && transaction.scope !== scopeFilter) {
        return false;
      }

      if (typeFilter !== "all" && transaction.type !== typeFilter) {
        return false;
      }

      if (shopFilter !== "all" && transaction.shopId !== shopFilter) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const searchableText = normalizeSearchValue(
        [
          transaction.title,
          transaction.supportingText,
          transaction.categoryLabel,
          transaction.shopName,
          transaction.contactPhone,
          transaction.scope === "shop" ? t("scope.shop") : t("scope.personal"),
        ]
          .filter(Boolean)
          .join(" "),
      );

      return searchableText.includes(normalizedQuery);
    });
  }, [decoratedTransactions, deferredSearch, scopeFilter, shopFilter, t, typeFilter]);

  const groupedTransactions = useMemo(() => {
    return filteredTransactions.reduce<
      Array<{ dayKey: string; label: string; items: DecoratedTransaction[] }>
    >((groups, transaction) => {
      const dayKey = startOfDay(transaction.parsedDate).toISOString();
      const lastGroup = groups[groups.length - 1];

      if (lastGroup?.dayKey === dayKey) {
        lastGroup.items.push(transaction);
        return groups;
      }

      groups.push({
        dayKey,
        label: getDayLabel(
          transaction.parsedDate,
          t("history.dayLabels.today"),
          t("history.dayLabels.yesterday"),
        ),
        items: [transaction],
      });

      return groups;
    }, []);
  }, [filteredTransactions, t]);

  const hasTransactions = transactions.length > 0;
  const hasActiveFilters =
    search.trim().length > 0 ||
    scopeFilter !== "all" ||
    typeFilter !== "all" ||
    shopFilter !== "all" ||
    fromMonth !== initialFromMonth ||
    toMonth !== initialToMonth;

  function clearFilters() {
    setSearch("");
    setScopeFilter("all");
    setTypeFilter("all");
    setShopFilter("all");
    setFromMonth(initialFromMonth);
    setToMonth(initialToMonth);
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <section className="rounded-[1.15rem] bg-primary px-4 py-4 text-primary-foreground">
            <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-primary-foreground/70">
              {t("history.monthlyIncome")}
            </p>
            <p className="mt-2 text-2xl leading-none font-bold">
              {formatCurrency({ amount: rangeSummary.income })}
            </p>
          </section>

          <section className="rounded-[1.15rem] bg-secondary px-4 py-4 text-secondary-foreground">
            <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-secondary-foreground/75">
              {t("history.monthlyExpense")}
            </p>
            <p className="mt-2 text-2xl leading-none font-bold">
              {formatCurrency({ amount: rangeSummary.expense })}
            </p>
          </section>
        </div>
         

  <InputGroup>
      <InputGroupInput  value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("history.searchPlaceholder")}
             
           />
      <InputGroupAddon>
         <HugeiconsIcon
            icon={Search01Icon}
            size={18}
           
          />
      </InputGroupAddon> 
    </InputGroup>

        <div className="flex overflow-auto gap-2 px-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="muted"
                size="sm" 
              >
                <HugeiconsIcon icon={Calendar03Icon}/>
                {getMonthRangeLabel(fromMonth, toMonth, t("history.range.to"))}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 space-y-3">
              <div className="grid gap-2">
                <label className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {t("history.range.from")}
                </label>
                <input
                  type="month"
                  value={fromMonth}
                  onChange={(event) => {
                    if (event.target.value) {
                      setFromMonth(event.target.value);
                    }
                  }}
                  disabled={isLoadingRange}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm font-semibold"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {t("history.range.toLabel")}
                </label>
                <input
                  type="month"
                  value={toMonth}
                  onChange={(event) => {
                    if (event.target.value) {
                      setToMonth(event.target.value);
                    }
                  }}
                  disabled={isLoadingRange}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm font-semibold"
                />
              </div>
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="muted"
                  size="sm"
                  onClick={() => {
                    setFromMonth(initialFromMonth);
                    setToMonth(initialToMonth);
                  }}
                  className="capitalize"
                >
                  {t("history.range.clear")}
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          <Select
            value={typeFilter}
            onValueChange={(value) => setTypeFilter(value as "all" | TransactionType)}
          >
            <SelectTrigger >
              <div className="flex items-center gap-2">
                <HugeiconsIcon icon={FilterHorizontalIcon}/>
                <SelectValue placeholder={t("history.filters.type")} />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("history.filters.allTypes")}</SelectItem>
              <SelectItem value="income">{t("type.income")}</SelectItem>
              <SelectItem value="expense">{t("type.expense")}</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={scopeFilter}
            onValueChange={(value) => setScopeFilter(value as "all" | TransactionScope)}
          >
            <SelectTrigger >
              <div className="flex items-center gap-2">
                <HugeiconsIcon icon={FilterHorizontalIcon}  />
                <SelectValue placeholder={t("history.filters.scope")} />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("history.filters.allScopes")}</SelectItem>
              <SelectItem value="personal">{t("scope.personal")}</SelectItem>
              <SelectItem value="shop">{t("scope.shop")}</SelectItem>
            </SelectContent>
          </Select>

          {shops.length > 0 ? (
            <Select
              value={shopFilter}
              onValueChange={(value) => setShopFilter(value)}
            >
              <SelectTrigger>
                <div className="flex items-center gap-2">
                  <HugeiconsIcon icon={Store04Icon}/>
                  <SelectValue placeholder={t("history.filters.shop")} />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("history.filters.allShops")}</SelectItem>
                {shops.map((shop) => (
                  <SelectItem key={shop.id} value={shop.id}>
                    {shop.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
        </div>

        {hasActiveFilters ? (
          <div className="flex items-center justify-between gap-3 px-1">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-slate-500">
              {t("history.results", { count: filteredTransactions.length })}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-8 rounded-full px-3 text-xs font-semibold text-slate-500"
            >
              {t("history.filters.clear")}
            </Button>
          </div>
        ) : null}

        {isLoadingRange || rangeError ? (
          <p className="px-1 text-xs font-semibold text-muted-foreground">
            {rangeError ?? t("history.loading")}
          </p>
        ) : null}

        {!hasTransactions ? (
          <Empty >
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <HugeiconsIcon icon={TransactionHistoryIcon} />
              </EmptyMedia>
              <EmptyTitle>{t("history.empty.title")}</EmptyTitle>
              <EmptyDescription>{t("history.empty.description")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild className="w-full">
                <Link href="/transactions/new">{t("history.new")}</Link>
              </Button>
            </EmptyContent>
          </Empty>
        ) : groupedTransactions.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <HugeiconsIcon icon={TransactionHistoryIcon} />
              </EmptyMedia>
              <EmptyTitle>{t("history.noResults.title")}</EmptyTitle>
              <EmptyDescription>{t("history.noResults.description")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={clearFilters}
              >
                {t("history.filters.clear")}
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="space-y-5">
            {groupedTransactions.map((group, index) => (
              <section
                key={group.dayKey}
                className={cn("space-y-3", index > 0 && "border-t border-[#e1e6ee] pt-4")}
              >
                <p className="px-1 text-xs font-extrabold uppercase tracking-widest text-muted-foreground">
                  {group.label}
                </p>

                <div className="space-y-3">
                  {group.items.map((transaction) => {
                    const icon = categoryIcons[transaction.category];
                    const isIncome = transaction.type === "income";

                    return (
                      <button
                        key={transaction.id}
                        type="button"
                        className="w-full text-left"
                        onClick={() => setSelectedTransaction(transaction)}
                      >
                        <Card
                          size="sm"
                          className="cursor-pointer transition-colors hover:bg-slate-50"
                        >
                          <CardContent className="flex items-center gap-3">
                            <div
                              className={cn(
                                "grid size-12 shrink-0 place-content-center rounded-2xl",
                                categoryColorClasses[transaction.category],
                              )}
                            >
                              <HugeiconsIcon icon={icon} size={20} />
                            </div>

                            <div className="min-w-0 flex-1">
                            <h3>
                              {transaction.title}
                            </h3>

                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
                              <Badge
                                variant="outline"
                                className={cn(
                                  "h-5 border-0 px-2 text-[0.6rem] font-extrabold uppercase tracking-[0.12em]",
                                  transaction.scope === "shop"
                                    ? "bg-[#fde9be] text-[#a66b00]"
                                    : "bg-[#daf5de] text-[#2f9441]",
                                )}
                              >
                                {transaction.scope === "shop"
                                  ? t("scope.shop")
                                  : t("scope.personal")}
                              </Badge>

                              <span>{format(transaction.parsedDate, "hh:mm a")}</span>
                            </div>

                            {transaction.supportingText ? (
                              <p className="mt-1 ps-1 truncate text-xs text-slate-400">
                                To: {transaction.supportingText}
                              </p>
                            ) : null}
                          </div>

                          <div className="shrink-0 text-right">
                            <p
                              className={cn(
                                "text-xl leading-none font-bold",
                                isIncome ? "text-[#2f9441]" : "text-[#e14949]",
                              )}
                            >
                              {isIncome ? "+" : "-"}
                              {formatCurrency({ amount: transaction.amount })}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="pointer-events-none sticky bottom-4 z-20 mt-auto flex justify-end">
          <Button
            asChild
            size="icon-sm"
            className="pointer-events-auto size-12 rounded-full bg-[#f6a300] text-[#5e3a00] shadow-[0_18px_30px_-16px_rgba(246,163,0,0.95)] hover:bg-[#ffb623]"
          >
            <Link href="/transactions/new" aria-label={t("history.new")}>
              <HugeiconsIcon icon={Add01Icon} size={24} />
            </Link>
          </Button>
        </div>
      </div>
      <TransactionDetailsModal
        open={detailsOpen}
        transaction={selectedTransaction}
        onOpenChange={handleDetailsOpenChange}
        onDeleted={handleTransactionDeleted}
      />
    </>
  );
}

