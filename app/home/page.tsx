import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import SignOutButton from "@/components/shared/SignOutButton";
import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { getAuth } from "@/lib/auth";

export default async function HomePage() {
  let session = null;

  try {
    const auth = await getAuth();
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    session = null;
  }
  const t = await getTranslations("Home");

  if (!session?.user) {
    redirect("/auth/start");
  }
 
  const nextProfilePath =
    session.user.role === "seller" ? "/auth/shop/profile" : "/auth/farmer/profile";

  if (!session.user.profileCompleted) {
    redirect(nextProfilePath);
  }

  return (
    <MobileContainer>
      <div className="flex min-h-svh flex-col justify-between gap-6 py-8">
        <div className="space-y-4">
          <Badge>{t("authenticated.readyBadge")}</Badge>
          <div className="space-y-2">
            <h1>{t("authenticated.title", { name: session.user.name })}</h1>
            <p className="text-muted-foreground">
              {session.user.role === "seller"
                ? t("authenticated.sellerSummary")
                : t("authenticated.farmerSummary")}
            </p>
          </div>

          <div className="space-y-3">
            <section className="rounded-md bg-muted p-4">
              <small className="font-black uppercase text-muted-foreground">
                {t("authenticated.phoneLabel")}
              </small>
              <p className="mt-1 font-semibold">{session.user.phone}</p>
            </section>

            <section className="rounded-md bg-muted p-4">
              <small className="font-black uppercase text-muted-foreground">
                {t("authenticated.roleLabel")}
              </small>
              <p className="mt-1 font-semibold">
                {session.user.role === "seller"
                  ? t("authenticated.sellerRole")
                  : t("authenticated.farmerRole")}
              </p>
            </section>
          </div>
        </div>

        <SignOutButton />
      </div>
    </MobileContainer>
  );
}
