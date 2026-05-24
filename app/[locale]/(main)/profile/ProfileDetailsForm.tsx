"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { toast } from "sonner";

import AddressField from "@/components/shared/AddressField";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  createAccountProfileSchema,
  type AccountProfileFormValues,
} from "@/lib/formSchemas";
import type { AddressLocationValue, AccountProfileApiResponse } from "@/lib/types";

import ProfilePageShell from "./ProfilePageShell";

type ProfileDetailsFormProps = {
  phone: string;
  mode: "onboarding" | "edit";
};

export default function ProfileDetailsForm({
  phone,
  mode,
}: ProfileDetailsFormProps) {
  const authProfileT = useTranslations("AuthProfile");
  const profileT = useTranslations("Profile");
  const validationT = useTranslations("AuthProfile.validation");
  const router = useRouter();
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const isOnboarding = mode === "onboarding";

  const schema = useMemo(
    () => createAccountProfileSchema(validationT),
    [validationT],
  );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm<AccountProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      address: "",
      addressLatitude: null,
      addressLongitude: null,
      addressPlaceId: null,
      addressState: null,
      addressStateCode: null,
      addressDistrict: null,
      addressCity: null,
      addressPostalCode: null,
      addressCountry: null,
      addressCountryCode: null,
      addressLocality: null,
      addressSublocality: null,
    },
    mode: "onBlur",
  });

  useEffect(() => {
    let isActive = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/users/profile", {
          method: "GET",
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/");
          return;
        }

        if (!response.ok) {
          throw new Error(authProfileT("common.loadFailed"));
        }

        const data = (await response.json().catch(() => null)) as
          | AccountProfileApiResponse
          | null;

        if (!data?.success) {
          throw new Error(authProfileT("common.loadFailed"));
        }

        if (!isActive) {
          return;
        }

        reset({
          fullName: data.data.profile.fullName || "",
          address: data.data.profile.address || "",
          addressLatitude: data.data.profile.addressLatitude ?? null,
          addressLongitude: data.data.profile.addressLongitude ?? null,
          addressPlaceId: data.data.profile.addressPlaceId ?? null,
          addressState: data.data.profile.addressState ?? null,
          addressStateCode: data.data.profile.addressStateCode ?? null,
          addressDistrict: data.data.profile.addressDistrict ?? null,
          addressCity: data.data.profile.addressCity ?? null,
          addressPostalCode: data.data.profile.addressPostalCode ?? null,
          addressCountry: data.data.profile.addressCountry ?? null,
          addressCountryCode: data.data.profile.addressCountryCode ?? null,
          addressLocality: data.data.profile.addressLocality ?? null,
          addressSublocality: data.data.profile.addressSublocality ?? null,
        });
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : authProfileT("common.loadFailed"),
        );
      } finally {
        if (isActive) {
          setIsLoadingProfile(false);
        }
      }
    }

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [authProfileT, reset, router]);

  const addressLatitude = watch("addressLatitude");
  const addressLongitude = watch("addressLongitude");
  const addressPlaceId = watch("addressPlaceId");
  const addressState = watch("addressState");
  const addressStateCode = watch("addressStateCode");
  const addressDistrict = watch("addressDistrict");
  const addressCity = watch("addressCity");
  const addressPostalCode = watch("addressPostalCode");
  const addressCountry = watch("addressCountry");
  const addressCountryCode = watch("addressCountryCode");
  const addressLocality = watch("addressLocality");
  const addressSublocality = watch("addressSublocality");

  function applyAddressValue(nextValue: AddressLocationValue) {
    setValue("addressLatitude", nextValue.latitude, {
      shouldDirty: true,
    });
    setValue("addressLongitude", nextValue.longitude, {
      shouldDirty: true,
    });
    setValue("addressPlaceId", nextValue.placeId, {
      shouldDirty: true,
    });
    setValue("addressState", nextValue.state, {
      shouldDirty: true,
    });
    setValue("addressStateCode", nextValue.stateCode, {
      shouldDirty: true,
    });
    setValue("addressDistrict", nextValue.district, {
      shouldDirty: true,
    });
    setValue("addressCity", nextValue.city, {
      shouldDirty: true,
    });
    setValue("addressPostalCode", nextValue.postalCode, {
      shouldDirty: true,
    });
    setValue("addressCountry", nextValue.country, {
      shouldDirty: true,
    });
    setValue("addressCountryCode", nextValue.countryCode, {
      shouldDirty: true,
    });
    setValue("addressLocality", nextValue.locality, {
      shouldDirty: true,
    });
    setValue("addressSublocality", nextValue.sublocality, {
      shouldDirty: true,
    });
  }

  async function onSubmit(values: AccountProfileFormValues) {
    try {
      const response = await fetch("/api/users/profile", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data = (await response.json().catch(() => null)) as
        | { message?: string }
        | null;

      if (!response.ok) {
        throw new Error(data?.message || authProfileT("common.saveFailed"));
      }

      if (isOnboarding) {
        router.push("/my-shops/new?onboarding=true");
      } else {
        toast.success(profileT("editForm.saved"));
        router.push("/profile");
      }

      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : authProfileT("common.saveFailed"),
      );
    }
  }

  const pageTitle = isOnboarding
    ? `${authProfileT("account.titleBefore")} ${authProfileT("account.titleAccent")} ${authProfileT("account.titleAfter")}`
        .replace(/\s+/g, " ")
        .trim()
    : profileT("editForm.title");

  return (
    <ProfilePageShell
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5"
    >
      <div className="flex h-full flex-col gap-6">
        <section className="space-y-3 px-1">
          <small className="font-black uppercase tracking-[0.18em] text-primary">
            {isOnboarding
              ? authProfileT("account.badgeOnboarding")
              : profileT("editForm.badge")}
          </small>
          <div className="space-y-2">
            <h1 className="text-3xl leading-tight">{pageTitle}</h1>
            <p className="text-muted-foreground">
              {isOnboarding
                ? authProfileT("account.intro")
                : profileT("editForm.intro")}
            </p>
          </div>
        </section>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex grow flex-col gap-5"
        >
          <section className="rounded-4xl border border-border/70 bg-card p-4 shadow-sm">
            <small className="font-black uppercase tracking-[0.16em] text-muted-foreground">
              {authProfileT("account.phoneLabel")}
            </small>
            <p className="mt-2 text-base font-semibold">{phone}</p>
          </section>

          <section className="space-y-5 rounded-4xl border border-border/70 bg-card p-4 shadow-sm">
            <Controller
              name="fullName"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{authProfileT("account.fields.fullName")}</FieldLabel>
                  <FieldContent>
                    <InputGroup>
                      <InputGroupAddon>
                        <HugeiconsIcon icon={UserIcon} className="text-primary" />
                      </InputGroupAddon>

                      <InputGroupInput
                        {...field}
                        placeholder={authProfileT("account.placeholders.fullName")}
                      />
                    </InputGroup>

                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </FieldContent>
                </Field>
              )}
            />

            <Controller
              name="address"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{authProfileT("account.fields.address")}</FieldLabel>
                  <FieldContent>
                    <AddressField
                      value={{
                        address: field.value ?? "",
                        latitude: addressLatitude ?? null,
                        longitude: addressLongitude ?? null,
                        placeId: addressPlaceId ?? null,
                        state: addressState ?? null,
                        stateCode: addressStateCode ?? null,
                        district: addressDistrict ?? null,
                        city: addressCity ?? null,
                        postalCode: addressPostalCode ?? null,
                        country: addressCountry ?? null,
                        countryCode: addressCountryCode ?? null,
                        locality: addressLocality ?? null,
                        sublocality: addressSublocality ?? null,
                      }}
                      onChange={(nextValue) => {
                        field.onChange(nextValue.address);
                        applyAddressValue(nextValue);
                      }}
                      onBlur={field.onBlur}
                      placeholder={authProfileT("account.placeholders.address")}
                      invalid={fieldState.invalid}
                      messages={{
                        helperText: authProfileT("addressField.helperText"),
                        useCurrentLocation: authProfileT(
                          "addressField.useCurrentLocation",
                        ),
                        locating: authProfileT("addressField.locating"),
                        searching: authProfileT("addressField.searching"),
                        noResults: authProfileT("addressField.noResults"),
                        apiUnavailable: authProfileT(
                          "addressField.apiUnavailable",
                        ),
                        locationUnsupported: authProfileT(
                          "addressField.locationUnsupported",
                        ),
                        locationDenied: authProfileT(
                          "addressField.locationDenied",
                        ),
                        locationUnavailable: authProfileT(
                          "addressField.locationUnavailable",
                        ),
                        locationAddressFailed: authProfileT(
                          "addressField.locationAddressFailed",
                        ),
                        placeDetailsFailed: authProfileT(
                          "addressField.placeDetailsFailed",
                        ),
                      }}
                    />

                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </FieldContent>
                </Field>
              )}
            />
          </section>

          <div className="mt-auto space-y-3 pb-4">
            <Button
              type="submit"
              disabled={isSubmitting || isLoadingProfile}
              className="h-14 w-full font-black"
            >
              {isLoadingProfile
                ? authProfileT("common.loading")
                : isSubmitting
                  ? authProfileT("common.saving")
                  : isOnboarding
                    ? authProfileT("account.submitOnboarding")
                    : profileT("editForm.submit")}
              <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2" />
            </Button>

            {isOnboarding ? (
              <p className="text-center text-xs font-medium text-muted-foreground">
                {authProfileT("account.onboardingHelper")}
              </p>
            ) : (
              <Button asChild variant="ghost" className="w-full">
                <Link href="/profile">{profileT("common.backToProfile")}</Link>
              </Button>
            )}
          </div>
        </form>
      </div>
    </ProfilePageShell>
  );
}
