import { buildGeoPoint, getGeoPointCoordinates } from "@/lib/utils";
import type {
  AddressDetails,
  AddressLocationValue,
  GeoPoint,
} from "@/lib/types";

type NullableString = string | null | undefined;

type AddressSource = {
  address?: string | null;
  formattedAddress?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  placeId?: string | null;
  state?: string | null;
  stateCode?: string | null;
  district?: string | null;
  city?: string | null;
  postalCode?: string | null;
  country?: string | null;
  countryCode?: string | null;
  locality?: string | null;
  sublocality?: string | null;
  location?: GeoPoint | null;
};

type GoogleAddressComponentLike = {
  long_name?: string;
  short_name?: string;
  types?: string[];
};

type GooglePlaceLike = {
  formatted_address?: string;
  place_id?: string;
  address_components?: GoogleAddressComponentLike[] | null;
  geometry?: {
    location?: {
      lat?: () => number;
      lng?: () => number;
    };
  };
};

function normalizeOptionalText(value: NullableString) {
  const normalized = value?.trim();

  return normalized ? normalized : null;
}

function getGoogleAddressComponent(
  components: GoogleAddressComponentLike[] | null | undefined,
  ...types: string[]
) {
  if (!components?.length) {
    return null;
  }

  return (
    components.find((component) =>
      types.some((type) => component.types?.includes(type)),
    ) ?? null
  );
}

export function createEmptyAddressValue(
  address = "",
): AddressLocationValue {
  return {
    address,
    latitude: null,
    longitude: null,
    placeId: null,
    state: null,
    stateCode: null,
    district: null,
    city: null,
    postalCode: null,
    country: null,
    countryCode: null,
    locality: null,
    sublocality: null,
  };
}

export function toAddressLocationValue(
  source?: AddressSource | null,
): AddressLocationValue {
  const location =
    source?.location ??
    buildGeoPoint(source?.latitude ?? null, source?.longitude ?? null);
  const coordinates = getGeoPointCoordinates(location);

  return {
    address:
      normalizeOptionalText(source?.address ?? source?.formattedAddress) ?? "",
    latitude:
      typeof source?.latitude === "number"
        ? source.latitude
        : coordinates.latitude,
    longitude:
      typeof source?.longitude === "number"
        ? source.longitude
        : coordinates.longitude,
    placeId: normalizeOptionalText(source?.placeId),
    state: normalizeOptionalText(source?.state),
    stateCode: normalizeOptionalText(source?.stateCode),
    district: normalizeOptionalText(source?.district),
    city: normalizeOptionalText(source?.city),
    postalCode: normalizeOptionalText(source?.postalCode),
    country: normalizeOptionalText(source?.country),
    countryCode: normalizeOptionalText(source?.countryCode),
    locality: normalizeOptionalText(source?.locality),
    sublocality: normalizeOptionalText(source?.sublocality),
  };
}

export function buildAddressDetails(
  value: AddressLocationValue,
): AddressDetails {
  return {
    formattedAddress: value.address.trim(),
    placeId: normalizeOptionalText(value.placeId),
    state: normalizeOptionalText(value.state),
    stateCode: normalizeOptionalText(value.stateCode),
    district: normalizeOptionalText(value.district),
    city: normalizeOptionalText(value.city),
    postalCode: normalizeOptionalText(value.postalCode),
    country: normalizeOptionalText(value.country),
    countryCode: normalizeOptionalText(value.countryCode),
    locality: normalizeOptionalText(value.locality),
    sublocality: normalizeOptionalText(value.sublocality),
    location: buildGeoPoint(value.latitude, value.longitude),
  };
}

export function getFormattedAddress(
  details?: Pick<AddressDetails, "formattedAddress"> | null,
  fallback?: string | null,
) {
  return normalizeOptionalText(details?.formattedAddress) ??
    normalizeOptionalText(fallback) ??
    "";
}

export function extractAddressLocationValueFromGooglePlace(
  place: GooglePlaceLike,
  fallbackCoordinates?: {
    latitude?: number | null;
    longitude?: number | null;
  },
): AddressLocationValue {
  const components = place.address_components ?? [];
  const localityComponent =
    getGoogleAddressComponent(components, "locality", "postal_town") ??
    getGoogleAddressComponent(components, "administrative_area_level_3");
  const sublocalityComponent =
    getGoogleAddressComponent(components, "sublocality_level_1") ??
    getGoogleAddressComponent(components, "sublocality");

  return {
    address: normalizeOptionalText(place.formatted_address) ?? "",
    latitude:
      place.geometry?.location?.lat?.() ?? fallbackCoordinates?.latitude ?? null,
    longitude:
      place.geometry?.location?.lng?.() ?? fallbackCoordinates?.longitude ?? null,
    placeId: normalizeOptionalText(place.place_id),
    state: normalizeOptionalText(
      getGoogleAddressComponent(components, "administrative_area_level_1")
        ?.long_name,
    ),
    stateCode: normalizeOptionalText(
      getGoogleAddressComponent(components, "administrative_area_level_1")
        ?.short_name,
    ),
    district: normalizeOptionalText(
      getGoogleAddressComponent(components, "administrative_area_level_2")
        ?.long_name,
    ),
    city: normalizeOptionalText(localityComponent?.long_name),
    postalCode: normalizeOptionalText(
      getGoogleAddressComponent(components, "postal_code")?.long_name,
    ),
    country: normalizeOptionalText(
      getGoogleAddressComponent(components, "country")?.long_name,
    ),
    countryCode: normalizeOptionalText(
      getGoogleAddressComponent(components, "country")?.short_name,
    ),
    locality: normalizeOptionalText(localityComponent?.long_name),
    sublocality: normalizeOptionalText(sublocalityComponent?.long_name),
  };
}
