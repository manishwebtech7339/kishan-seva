"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LOCALE_COOKIE_NAME, isAppLocale } from "@/lib/i18n/config";

export async function setLocaleAction(formData: FormData) {
  const locale = formData.get("locale");
  const rawPathname = formData.get("pathname");
  const pathname =
    typeof rawPathname === "string" &&
    rawPathname.startsWith("/") &&
    !rawPathname.startsWith("//")
      ? rawPathname
      : "/";

  if (isAppLocale(locale)) {
    const cookieStore = await cookies();

    cookieStore.set(LOCALE_COOKIE_NAME, locale, {
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
      sameSite: "lax",
    });
  }

  revalidatePath(pathname);
  redirect(pathname);
}
