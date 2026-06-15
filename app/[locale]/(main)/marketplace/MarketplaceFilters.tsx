"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import usePlacesAutocompleteService, {
  type PlaceDetailsResult,
  type PlacePrediction,
} from "react-google-autocomplete/lib/usePlacesAutocompleteService";
import {
  createMarketplaceQueryString,
  marketplaceDefaultRadiusKm,
  marketplacePageSize,
  type MarketplaceLocationParams,
  type MarketplaceTab,
} from "@/lib/marketplace";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon, MapsLocation01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";

type MarketplaceFiltersProps = {
  search: string;
  activeTab: MarketplaceTab;
  location: MarketplaceLocationParams | null;
};

const marketplaceLocationStorageKey = "marketplace:selected-location";
const marketplaceAutoLocationStorageKey = "marketplace:auto-location-tried";

function readStoredLocation() {
  try {
    const value = window.localStorage.getItem(marketplaceLocationStorageKey);

    if (!value) {
      return null;
    }

    const parsed = JSON.parse(value) as MarketplaceLocationParams;

    if (
      Number.isFinite(parsed.latitude) &&
      Number.isFinite(parsed.longitude) &&
      Number.isFinite(parsed.radiusKm)
    ) {
      return parsed;
    }
  } catch {
    return null;
  }

  return null;
}

function saveStoredLocation(location: MarketplaceLocationParams | null) {
  if (!location) {
    window.localStorage.removeItem(marketplaceLocationStorageKey);
    return;
  }

  window.localStorage.setItem(marketplaceLocationStorageKey, JSON.stringify(location));
}

export default function MarketplaceFilters({
  search,
  activeTab,
  location,
}: MarketplaceFiltersProps) {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Marketplace");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? "";

  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(search);
  const [debouncedValue, setDebouncedValue] = useState(search);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [locationSearchValue, setLocationSearchValue] = useState(location?.name ?? "");
  const [isLocationFocused, setIsLocationFocused] = useState(false);
  const [hasLocationSearched, setHasLocationSearched] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const normalizedSearchValue = searchValue.trim();
  const normalizedSearch = search.trim();
  const isSearchLoading =
    normalizedSearchValue !== debouncedValue ||
    debouncedValue !== normalizedSearch ||
    isPending;
  const googleLanguage = locale === "hi" ? "hi" : "en";
  const {
    placesService,
    placePredictions,
    getPlacePredictions,
    isPlacePredictionsLoading,
    refreshSessionToken,
  } = usePlacesAutocompleteService({
    apiKey,
    debounce: 350,
    language: googleLanguage,
    sessionToken: true,
    options: {
      componentRestrictions: {
        country: "in",
      },
      types: ["geocode"],
    },
  });

  function getGoogleMaps() {
    return (
      window as Window & {
        google?: {
          maps?: {
            Geocoder?: new () => {
              geocode: (
                request: { location: { lat: number; lng: number } },
                callback: (
                  results: Array<{
                    formatted_address?: string;
                    place_id?: string;
                  }> | null,
                  status: string,
                ) => void,
              ) => void;
            };
            places?: {
              PlacesService: new (
                container: HTMLDivElement,
              ) => {
                getDetails: (
                  request: {
                    placeId: string;
                    fields: string[];
                  },
                  callback: (place: PlaceDetailsResult | null) => void,
                ) => void;
              };
            };
          };
        };
      }
    ).google;
  }

  function getPlacesService() {
    if (placesService) {
      return placesService;
    }

    const googleMaps = getGoogleMaps();

    if (!googleMaps?.maps?.places?.PlacesService) {
      return null;
    }

    return new googleMaps.maps.places.PlacesService(document.createElement("div"));
  }

  function createQuery(nextLocation: MarketplaceLocationParams | null, nextSearch = search) {
    return createMarketplaceQueryString(
      {
        tab: activeTab,
        search: nextSearch,
        location: nextLocation,
        productsLimit: marketplacePageSize,
        shopsLimit: marketplacePageSize,
      },
      {
        productsLimit: marketplacePageSize,
        shopsLimit: marketplacePageSize,
      },
    );
  }

  function pushMarketplace(queryString: string) {
    startTransition(() => {
      router.push(
        `${localizePathname("/marketplace", locale)}${queryString ? `?${queryString}` : ""}`,
      );
    });
  }

  function applyLocation(nextLocation: MarketplaceLocationParams | null) {
    saveStoredLocation(nextLocation);
    setLocationSearchValue(nextLocation?.name ?? "");
    setHasLocationSearched(false);
    getPlacePredictions({ input: "" });
    pushMarketplace(createQuery(nextLocation));
  }

  function getCurrentPosition() {
    return new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      });
    });
  }

  async function reverseGeocodeLocation(latitude: number, longitude: number) {
    const googleMaps = getGoogleMaps();

    if (!googleMaps?.maps?.Geocoder) {
      return t("filters.currentLocationFallback");
    }

    const geocoder = new googleMaps.maps.Geocoder();

    return new Promise<string>((resolve) => {
      geocoder.geocode(
        {
          location: {
            lat: latitude,
            lng: longitude,
          },
        },
        (results, status) => {
          const address = results?.[0]?.formatted_address?.trim();
          resolve(status === "OK" && address ? address : t("filters.currentLocationFallback"));
        },
      );
    });
  }

  async function handleUseCurrentLocation({ silent = false } = {}) {
    if (!("geolocation" in navigator)) {
      if (!silent) {
        toast.error(t("filters.locationUnsupported"));
      }
      return;
    }

    setIsLocating(true);

    try {
      const position = await getCurrentPosition();
      const nextLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        radiusKm: marketplaceDefaultRadiusKm,
        name: await reverseGeocodeLocation(
          position.coords.latitude,
          position.coords.longitude,
        ),
      };

      applyLocation(nextLocation);
    } catch (error) {
      const geolocationError = error as GeolocationPositionError;

      if (!silent) {
        toast.error(
          geolocationError.code === geolocationError.PERMISSION_DENIED
            ? t("filters.locationDenied")
            : t("filters.locationFetchFailed"),
        );
      }
    } finally {
      setIsLocating(false);
    }
  }

  function handleLocationInputChange(nextValue: string) {
    setLocationSearchValue(nextValue);
    setIsLocationFocused(true);

    if (nextValue.trim().length < 3) {
      setHasLocationSearched(false);
      getPlacePredictions({ input: "" });
      return;
    }

    setHasLocationSearched(true);
    getPlacePredictions({ input: nextValue });
  }

  async function handleSuggestionSelect(placeId: string) {
    const livePlacesService = getPlacesService();

    if (!apiKey || !livePlacesService) {
      toast.error(t("filters.locationUnavailable"));
      return;
    }

    livePlacesService.getDetails(
      {
        placeId,
        fields: ["formatted_address", "geometry", "place_id"],
      },
      (place: PlaceDetailsResult | null) => {
        const latitude = place?.geometry?.location?.lat?.();
        const longitude = place?.geometry?.location?.lng?.();
        const address = place?.formatted_address?.trim();

        if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !address) {
          toast.error(t("filters.placeDetailsFailed"));
          return;
        }

        applyLocation({
          latitude: latitude as number,
          longitude: longitude as number,
          radiusKm: marketplaceDefaultRadiusKm,
          name: address,
        });
        refreshSessionToken();
        setIsLocationFocused(false);
      },
    );
  }

  // Debounce  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(searchValue.trim());
    }, 1000);

    return () => clearTimeout(timer);
  }, [searchValue]);

  // Trigger search when debounced value changes
  useEffect(() => {
    if (debouncedValue === search.trim()) {
      return;
    }

    const queryString = createMarketplaceQueryString(
      {
        tab: activeTab,
        search,
        location,
        productsLimit: marketplacePageSize,
        shopsLimit: marketplacePageSize,
      },
      {
        search: debouncedValue,
        location,
        productsLimit: marketplacePageSize,
        shopsLimit: marketplacePageSize,
      }
    );

    startTransition(() => {
      router.push(
        `${localizePathname("/marketplace", locale)}${queryString ? `?${queryString}` : ""}`,
      );
    });
  }, [debouncedValue, activeTab, locale, router]); // eslint-disable-line

  useEffect(() => {
    setLocationSearchValue(location?.name ?? "");
  }, [location?.name]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsLocationFocused(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  useEffect(() => {
    if (location) {
      saveStoredLocation(location);
      return;
    }

    const storedLocation = readStoredLocation();

    if (storedLocation) {
      pushMarketplace(createQuery(storedLocation));
      return;
    }

    if (window.localStorage.getItem(marketplaceAutoLocationStorageKey)) {
      return;
    }

    window.localStorage.setItem(marketplaceAutoLocationStorageKey, "true");
    void handleUseCurrentLocation({ silent: true });
  }, []); // eslint-disable-line

  const showSuggestions =
    isLocationFocused &&
    locationSearchValue.trim().length >= 3 &&
    (isPlacePredictionsLoading || hasLocationSearched);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <InputGroup aria-busy={isSearchLoading}>
          <InputGroupInput
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder={t("filters.searchPlaceholder")}
            aria-label={t("filters.searchLabel")}
          />
          <InputGroupAddon align="inline-end">
            {isSearchLoading ? (
              <Spinner className="size-4" strokeWidth={2} />
            ) : (
              <HugeiconsIcon icon={Search01Icon} size={18} />
            )}
          </InputGroupAddon>
        </InputGroup>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              type="button"
              variant={location ? "default" : "secondary"}
              size="icon"
              className="shrink-0 rounded-full"
              aria-label={t("filters.locationDialogTitle")}
            >
              <HugeiconsIcon icon={Location01Icon} size={18} />
            </Button>
          </DialogTrigger>
          <DialogContent className="gap-4">
            <DialogHeader>
              <DialogTitle>{t("filters.locationDialogTitle")}</DialogTitle>
              <DialogDescription>{t("filters.locationDialogDescription")}</DialogDescription>
            </DialogHeader>

            <div ref={containerRef} className="space-y-4">
              <div className="rounded-3xl border border-border bg-background p-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  {t("filters.activeLocation")}
                </p>
                <p className="mt-1 line-clamp-2 text-sm font-medium">
                  {location?.name || t("filters.noActiveLocation")}
                </p>
                {location ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("filters.radiusLabel", { radius: location.radiusKm })}
                  </p>
                ) : null}
              </div>

              <Button
                type="button"
                variant="secondary"
                className="h-11 w-full justify-center rounded-2xl font-semibold"
                onClick={() => handleUseCurrentLocation()}
                disabled={isLocating}
              >
                {isLocating ? <Spinner className="size-4" strokeWidth={2} /> : null}
                {isLocating ? t("filters.locating") : t("filters.useCurrentLocation")}
              </Button>

              <div className="space-y-2">
                <InputGroup className="h-12 bg-background border border-border">
                  <InputGroupAddon>
                    <HugeiconsIcon icon={MapsLocation01Icon} className="text-primary" />
                  </InputGroupAddon>
                  <InputGroupInput
                    value={locationSearchValue}
                    onChange={(event) => handleLocationInputChange(event.target.value)}
                    onFocus={() => setIsLocationFocused(true)}
                    placeholder={t("filters.locationPlaceholder")}
                    aria-label={t("filters.locationHelper")}
                    autoComplete="off"
                  />
                  {location ? (
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton
                        size="xs"
                        // variant="ghost"
                        onClick={() => applyLocation(null)}
                      >
                        {t("filters.clearLocation")}
                      </InputGroupButton>
                    </InputGroupAddon>
                  ) : null}
                </InputGroup>

                {showSuggestions ? (
                  <div className="overflow-hidden rounded-3xl border border-border/70 bg-background shadow-sm">
                    {isPlacePredictionsLoading ? (
                      <div className="flex items-center gap-2 px-3 py-3 text-sm text-muted-foreground">
                        <Spinner className="size-4" strokeWidth={2} />
                        <span>{t("filters.searchingLocations")}</span>
                      </div>
                    ) : placePredictions.length > 0 ? (
                      <div className="divide-y divide-border/60">
                        {placePredictions.map((suggestion: PlacePrediction) => (
                          <button
                            key={suggestion.place_id}
                            type="button"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => handleSuggestionSelect(suggestion.place_id)}
                            className={cn(
                              "flex w-full flex-col items-start gap-1 px-3 py-3 text-left transition-colors hover:bg-muted",
                              "focus-visible:bg-muted focus-visible:outline-none",
                            )}
                          >
                            <span className="text-sm font-semibold">
                              {suggestion.structured_formatting?.main_text ||
                                suggestion.description}
                            </span>
                            {suggestion.structured_formatting?.secondary_text ? (
                              <span className="text-xs text-muted-foreground">
                                {suggestion.structured_formatting.secondary_text}
                              </span>
                            ) : null}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="px-3 py-3 text-sm text-muted-foreground">
                        {t("filters.noLocationsFound")}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
            <Separator/>
            <div>
  <DialogClose asChild>
    <Button type="button" variant="outline" className="w-full">
      {t("filters.close")}
    </Button>
  </DialogClose>
</div>
          </DialogContent>
        </Dialog>
      </div>

      {location ? (
        <p className="flex items-center gap-1 px-1 text-xs font-medium text-muted-foreground">
          <HugeiconsIcon icon={Location01Icon} size={14} />
          <span className="truncate">{location.name || t("filters.currentLocationFallback")}</span>
        </p>
      ) : null}
    </div>
  );
}
