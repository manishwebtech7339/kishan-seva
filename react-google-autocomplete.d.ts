declare module "react-google-autocomplete/lib/usePlacesAutocompleteService" {
  export type PlacePrediction = {
    place_id: string;
    description: string;
    structured_formatting?: {
      main_text?: string;
      secondary_text?: string;
    };
  };

  export type PlaceDetailsResult = {
    formatted_address?: string;
    geometry?: {
      location?: {
        lat: () => number;
        lng: () => number;
      };
    };
    place_id?: string;
  };

  type UsePlacesAutocompleteServiceOptions = {
    apiKey: string;
    debounce?: number;
    language?: string;
    sessionToken?: boolean;
    options?: {
      componentRestrictions?: {
        country?: string;
      };
      types?: string[];
    };
  };

  type PlacesService = {
    getDetails: (
      request: {
        placeId: string;
        fields: string[];
      },
      callback: (place: PlaceDetailsResult | null) => void,
    ) => void;
  };

  export default function usePlacesAutocompleteService(
    options: UsePlacesAutocompleteServiceOptions,
  ): {
    placesService: PlacesService | null;
    placePredictions: PlacePrediction[];
    getPlacePredictions: (request: { input: string }) => void;
    isPlacePredictionsLoading: boolean;
    refreshSessionToken: () => void;
  };
}
