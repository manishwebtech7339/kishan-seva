import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { GeoPoint } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function buildGeoPoint(
  latitude?: number | null,
  longitude?: number | null,
): GeoPoint | null {
  if (
    typeof latitude !== "number" ||
    !Number.isFinite(latitude) ||
    typeof longitude !== "number" ||
    !Number.isFinite(longitude)
  ) {
    return null;
  }

  return {
    type: "Point",
    coordinates: [longitude, latitude],
  };
}

export function getGeoPointCoordinates(location?: GeoPoint | null): {
  latitude: number | null;
  longitude: number | null;
} {
  const [longitude, latitude] = location?.coordinates ?? [];

  return {
    latitude: typeof latitude === "number" ? latitude : null,
    longitude: typeof longitude === "number" ? longitude : null,
  };
}
