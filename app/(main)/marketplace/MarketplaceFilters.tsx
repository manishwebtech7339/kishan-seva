"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import AddressField from "@/components/shared/AddressField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  createMarketplaceQueryString,
  marketplacePageSize,
  type MarketplaceTab,
} from "@/lib/marketplace";

type LocationFilterValue = {
  address: string;
  latitude: number | null;
  longitude: number | null;
  placeId: string | null;
};

type MarketplaceFiltersProps = {
  search: string;
  location: string;
  activeTab: MarketplaceTab;
};

export default function MarketplaceFilters({
  search,
  location,
  activeTab,
}: MarketplaceFiltersProps) {
  const router = useRouter();
  const t = useTranslations("Marketplace");
  const [searchValue, setSearchValue] = useState(search);
  const [locationValue, setLocationValue] = useState<LocationFilterValue>({
    address: location,
    latitude: null,
    longitude: null,
    placeId: null,
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const queryString = createMarketplaceQueryString(
      {
        tab: activeTab,
        search,
        location,
        productsLimit: marketplacePageSize,
        shopsLimit: marketplacePageSize,
      },
      {
        search: searchValue.trim(),
        location: locationValue.address.trim(),
        productsLimit: marketplacePageSize,
        shopsLimit: marketplacePageSize,
      },
    );

    router.push(`/marketplace${queryString ? `?${queryString}` : ""}`);
  }

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder={t("filters.searchPlaceholder")}
            aria-label={t("filters.searchLabel")}
          />

          <AddressField
            value={locationValue}
            onChange={setLocationValue}
            placeholder={t("filters.locationPlaceholder")}
            messages={{
              helperText: t("filters.locationHelper"),
              useCurrentLocation: t("filters.useCurrentLocation"),
              locating: t("filters.locating"),
              searching: t("filters.searchingLocations"),
              noResults: t("filters.noLocationsFound"),
              apiUnavailable: t("filters.locationUnavailable"),
              locationUnsupported: t("filters.locationUnsupported"),
              locationDenied: t("filters.locationDenied"),
              locationUnavailable: t("filters.locationFetchFailed"),
              locationAddressFailed: t("filters.locationAddressFailed"),
              placeDetailsFailed: t("filters.placeDetailsFailed"),
            }}
          />

          <Button type="submit" className="w-full">
            {t("filters.apply")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
