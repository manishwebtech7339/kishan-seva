"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { HugeiconsIcon } from "@hugeicons/react";
import usePlacesAutocompleteService, {
  type PlaceDetailsResult,
  type PlacePrediction,
} from "react-google-autocomplete/lib/usePlacesAutocompleteService";
import {
  Location01Icon,
  MapsLocation01Icon,
} from "@hugeicons/core-free-icons";
import { toast } from "sonner";

import {
  createEmptyAddressValue,
  extractAddressLocationValueFromGooglePlace,
} from "@/lib/address";
import type { AddressLocationValue } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";

type AddressFieldMessages = {
  helperText: string;
  useCurrentLocation: string;
  locating: string;
  searching: string;
  noResults: string;
  apiUnavailable: string;
  locationUnsupported: string;
  locationDenied: string;
  locationUnavailable: string;
  locationAddressFailed: string;
  placeDetailsFailed: string;
};

type AddressFieldProps = {
  value: AddressLocationValue;
  onChange: (value: AddressLocationValue) => void;
  onBlur?: () => void;
  placeholder: string;
  disabled?: boolean;
  invalid?: boolean;
  messages: AddressFieldMessages;
};

export default function AddressField({
  value,
  onChange,
  onBlur,
  placeholder,
  disabled = false,
  invalid = false,
  messages,
}: AddressFieldProps) {
  const locale = useLocale();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? "";
  const [isFocused, setIsFocused] = useState(false);
  const [inputValue, setInputValue] = useState(value.address);
  const [isLocating, setIsLocating] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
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

  useEffect(() => {
    setInputValue(value.address);
  }, [value.address]);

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
                    address_components?: Array<{
                      long_name?: string;
                      short_name?: string;
                      types?: string[];
                    }>;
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

    return new googleMaps.maps.places.PlacesService(
      document.createElement("div"),
    );
  }

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  async function ensureApiReady() {
    const googleMaps = getGoogleMaps();

    if (apiKey && googleMaps?.maps) {
      return true;
    }

    toast.error(messages.apiUnavailable);

    return false;
  }

  function handleInputChange(nextAddress: string) {
    setInputValue(nextAddress);
    onChange(createEmptyAddressValue(nextAddress));
    setIsFocused(true);

    if (nextAddress.trim().length < 3) {
      setHasSearched(false);
      getPlacePredictions({ input: "" });
      return;
    }

    setHasSearched(true);
    getPlacePredictions({
      input: nextAddress,
    });
  }

  async function handleSuggestionSelect(placeId: string) {
    const ready = await ensureApiReady();
    const livePlacesService = getPlacesService();

    if (!ready || !livePlacesService) {
      return;
    }

    try {
      livePlacesService.getDetails(
        {
          placeId,
          fields: [
            "formatted_address",
            "geometry",
            "place_id",
            "address_components",
          ],
        },
        (place: PlaceDetailsResult | null) => {
          if (!place?.formatted_address) {
            toast.error(messages.placeDetailsFailed);
            return;
          }

          const placeAddressComponents = (
            place as PlaceDetailsResult & {
              address_components?: Array<{
                long_name?: string;
                short_name?: string;
                types?: string[];
              }>;
            }
          ).address_components;

          const nextValue = extractAddressLocationValueFromGooglePlace({
            formatted_address: place.formatted_address,
            place_id: place.place_id ?? placeId,
            address_components:
              placeAddressComponents?.map((component) => ({
                long_name: component.long_name,
                short_name: component.short_name,
                types: component.types,
              })) ?? [],
            geometry: place.geometry,
          });

          setInputValue(nextValue.address);
          onChange(nextValue);
          setHasSearched(false);
          getPlacePredictions({ input: "" });
          refreshSessionToken();
          setIsFocused(false);
        },
      );
    } catch {
      toast.error(messages.placeDetailsFailed);
    }
  }

  async function handleUseCurrentLocation() {
    const ready = await ensureApiReady();

    if (!ready) {
      return;
    }

    if (!("geolocation" in navigator)) {
      toast.error(messages.locationUnsupported);
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const googleMaps = getGoogleMaps();

          if (!googleMaps?.maps?.Geocoder) {
            throw new Error("Geocoder unavailable");
          }

          const geocoder = new googleMaps.maps.Geocoder();

          const bestResult = await new Promise<{
            formatted_address?: string;
            place_id?: string;
            address_components?: Array<{
              long_name?: string;
              short_name?: string;
              types?: string[];
            }>;
          }>((resolve, reject) => {
            geocoder.geocode(
              {
                location: {
                  lat: position.coords.latitude,
                  lng: position.coords.longitude,
                },
              },
              (results, status) => {
                const result = results?.[0];

                if (status !== "OK" || !result?.formatted_address) {
                  reject(new Error("Unable to reverse geocode location"));
                  return;
                }

                resolve(result);
              },
            );
          });

          const nextValue = extractAddressLocationValueFromGooglePlace(
            {
              formatted_address: bestResult.formatted_address ?? "",
              place_id: bestResult.place_id ?? undefined,
              address_components: bestResult.address_components ?? [],
            },
            {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            },
          );

          setInputValue(nextValue.address);
          onChange(nextValue);
          setHasSearched(false);
          getPlacePredictions({ input: "" });
          refreshSessionToken();
          setIsFocused(false);
        } catch {
          toast.error(messages.locationAddressFailed);
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          toast.error(messages.locationDenied);
        } else {
          toast.error(messages.locationUnavailable);
        }

        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      },
    );
  }

  const showSuggestions =
    isFocused &&
    inputValue.trim().length >= 3 &&
    (isPlacePredictionsLoading || hasSearched);

  return (
    <div ref={containerRef} className="space-y-3">
      <div className="flex flex-col gap-3 rounded-3xl border border-transparent bg-input/50 p-3">
        
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleUseCurrentLocation}
            disabled={disabled || isLocating}
            className="h-9 w-full justify-center rounded-2xl font-semibold sm:w-auto"
          >
            {isLocating ? <Spinner className="size-4" strokeWidth={2} /> : null}
            {isLocating ? messages.locating : messages.useCurrentLocation}
          </Button>

        <div className="space-y-2">
          <InputGroup className="h-12 bg-background">
            <InputGroupAddon>
              <HugeiconsIcon icon={MapsLocation01Icon} className="text-primary" />
            </InputGroupAddon>

            <InputGroupInput
              value={inputValue}
              onChange={(event) => handleInputChange(event.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={onBlur}
              placeholder={placeholder}
              disabled={disabled}
              aria-invalid={invalid}
              autoComplete="off"
            />
          </InputGroup>

          {showSuggestions ? (
            <div className="overflow-hidden rounded-3xl border border-border/70 bg-background shadow-sm">
              {isPlacePredictionsLoading ? (
                <div className="flex items-center gap-2 px-3 py-3 text-sm text-muted-foreground">
                  <Spinner className="size-4" strokeWidth={2} />
                  <span>{messages.searching}</span>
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
                  {messages.noResults}
                </div>
              )}
            </div>
          ) : null}
        </div>

        <small className="flex items-center gap-1">
            <HugeiconsIcon icon={Location01Icon} size={16} />
            <span>{messages.helperText}</span>
          </small>

      </div>
    </div>
  );
}
