"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import {
  createMarketplaceQueryString,
  marketplacePageSize,
  type MarketplaceTab,
} from "@/lib/marketplace";

type MarketplaceFiltersProps = {
  search: string;
  activeTab: MarketplaceTab;
};

export default function MarketplaceFilters({
  search,
  activeTab,
}: MarketplaceFiltersProps) {
  const router = useRouter();
  const t = useTranslations("Marketplace");

  const [searchValue, setSearchValue] = useState(search);
  const [debouncedValue, setDebouncedValue] = useState(search);

  // Debounce  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(searchValue.trim());
    }, 1000);

    return () => clearTimeout(timer);
  }, [searchValue]);

  // Trigger search when debounced value changes
  useEffect(() => {
    const queryString = createMarketplaceQueryString(
      {
        tab: activeTab,
        search,
        productsLimit: marketplacePageSize,
        shopsLimit: marketplacePageSize,
      },
      {
        search: debouncedValue,
        productsLimit: marketplacePageSize,
        shopsLimit: marketplacePageSize,
      }
    );

    router.push(`/marketplace${queryString ? `?${queryString}` : ""}`);
  }, [debouncedValue, activeTab, router]); // eslint-disable-line

  return (
    <div className="space-y-3">
      <Input
        value={searchValue}
        onChange={(event) => setSearchValue(event.target.value)}
        placeholder={t("filters.searchPlaceholder")}
        aria-label={t("filters.searchLabel")}
      />
    </div>
  );
}